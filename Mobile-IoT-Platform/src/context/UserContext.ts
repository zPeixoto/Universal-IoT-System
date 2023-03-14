import AsyncStorage from '@react-native-async-storage/async-storage';
import createDataContext from './createDataContext';
import { usersAPI } from '../configs/api';

import * as Yup from "yup";
import { userSchemaSignIn } from '../validations/UserValidation';
import { userSchemaProfile } from '../validations/UserValidation';

import getValidationError from '../utils/getValidationErrors';
import { USERS_API } from 'react-native-dotenv';
import axios from 'axios';


// Função Reducer
const userReducer = (state: any, action: any) => {
	switch (action.type) {
	case 'add_error':
		return { ...state, errorMessage: action.payload };
  case 'clear_error_message':
    return { ...state, errorMessage: "" };
  case 'error_validateDataProfile':
    return { ...state, nameError: action.nameError, emailError: action.emailError, passwordError: action.passwordError };
	case 'user_data':
		return { errorMessage: '', user_id: action.user_id, user_name: action.user_name, user_email: action.user_email,
      avatar_url: action.avatar_url, session_token: action.session_token, refresh_token: action.refresh_token  };
  case 'profileUpdate':
    return { ...state, user_name: action.user_name, user_email: action.user_email, avatar_url: action.avatar_url };
  case 'refreshToken':
    return { ...state, errorMessage: '',
      session_token: action.session_token ? action.session_token : state.session_token,
      refresh_token: action.refresh_token ? action.refresh_token : state.refresh_token,
      association_token: action.association_token ? action.association_token : state.association_token
    };
  case 'error_validateDataSignIn':
    return { emailError: action.emailError, passwordError: action.passwordError };
  case 'signout':
    return { errorMessage: '', user_id: null, user_name: null, user_email: null, avatar_url: null, session_token: null, association_token: null,
      refresh_token: null, libraries: [],  notification: [] };
	default:
		return state;
	}
};

const loadDataStorage = (dispatch: any) => async() => {
  dispatch({ type: 'user_data',
    user_id: await AsyncStorage.getItem('user_id'),
    user_name: await AsyncStorage.getItem('user_name'),
    user_email: await AsyncStorage.getItem('user_email'),
    avatar_url: await AsyncStorage.getItem('avatar_url'),
    session_token: await AsyncStorage.getItem('session_token'),
    refresh_token: JSON.parse(await AsyncStorage.getItem('refresh_token') || '{}')
  });
}

const signInValidationData = async ({ email, password }: { email: string; password: string }) => {
  try {
    await userSchemaSignIn.validate({email, password}, {abortEarly: false});
  } catch (error) {
    if(error instanceof Yup.ValidationError){
      const errors = getValidationError(error);
      return errors;
    }
  }
};

const clearErrorMessage = (dispatch: any) => () => {
  dispatch({ type: 'clear_error_message'});
};

// user_data
const signup = (dispatch: any) =>
  async ({ name, email, password, navigation }: {
    name: string;
    email: string;
    password: string;
    navigation: any;
  }) => {
	try {
		const response = await usersAPI.post(
        '/users',
			{ name, email, password },
			{ headers: { 'Content-Type': 'application/json' } },
		);

    await navigation.goBack();
		//await AsyncStorage.setItem('session_token', response.data.userToken);
		//dispatch({ type: 'user_data', session_token: "" });
	} catch (err) {
		console.log(err.response);
    console.log(err.message);
		dispatch({ type: 'add_error', payload: 'Um erro foi detetado no seu registo. Tente novamente.' });
	}
};

// user_data & error_validateDataSignIn
const signin = (dispatch: any) =>
  async ({ email, password }: { email: string; password: string }) => {

  const errors = await signInValidationData({ email, password });

  if(errors!) {
    console.log(errors);
    dispatch({ type: 'error_validateDataSignIn', emailError: errors["email"], passwordError: errors["password"]});
    return;
  }

	try {

		const response = await usersAPI.post(
			'/sessions',
			{ email, password },
			{ headers: { 'Content-Type': 'application/json' } },
		);

    await AsyncStorage.setItem('user_id', response.data.user.id);
    await AsyncStorage.setItem('user_name', response.data.user.name);
    await AsyncStorage.setItem('user_email', response.data.user.email);
    await AsyncStorage.setItem('avatar_url', response.data.user.avatar_url);
    await AsyncStorage.setItem('session_token', response.data.userToken);
    await AsyncStorage.setItem('refresh_token', JSON.stringify(response.data.refreshUserToken));

    dispatch({ type: 'user_data', user_id: response.data.user.id, user_name: response.data.user.name, user_email: response.data.user.email,
                avatar_url: response.data.user.avatar_url, session_token: response.data.userToken, refresh_token: response.data.refreshUserToken });

	} catch (err) {
    console.log(err.response);
    console.log(err.message);
		dispatch({ type: 'add_error', payload: 'Um erro foi detetado no seu login. Verifique se inseriu corretamente o e-mail e a senha.' });
	}
};

// signout
const signout = (dispatch: any) => async () => {
  await AsyncStorage.removeItem('session_token');
  await AsyncStorage.removeItem('refresh_token'),
  await AsyncStorage.removeItem('avatar_url'),
  await AsyncStorage.removeItem('user_id'),
  await AsyncStorage.removeItem('user_name'),
  await AsyncStorage.removeItem('user_email')
  dispatch({ type: 'signout' });
};

// profileUpdate
const profile = (dispatch: any) => async ({ name, email, password, newPassword, confirmPassword, sessionToken }: { name: string, email: string, password: string, newPassword: string, confirmPassword: string, sessionToken: string }) => {
	try {
		const response = await usersAPI.put(
			'/profile',
			{ name, email, password, newPassword, confirmPassword },
			{ headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${sessionToken}` } },
		);

    await AsyncStorage.setItem('avatar_url', response.data.user.avatar_url);
    await AsyncStorage.setItem('user_name', response.data.user.name);
    await AsyncStorage.setItem('user_email', response.data.user.email);

    dispatch({ type: 'profileUpdate', user_name: response.data.user.name, user_email:response.data.user.email, avatar_url: response.data.user.avatar_url });
	} catch (err) {
    console.log(err.response)
		dispatch({ type: 'add_error', payload: 'Um erro foi detetado durante o processo de alteração dos seus dados. Tente novamente.' });
	}
};

const updateAvatar = (dispatch: any) => async ({ image, sessionToken }: { image: string, sessionToken: string }) => {

  const extensionVerify = /\.jpe?g|png|gif$/g.exec(image.path)

  if(!extensionVerify){
    dispatch({ type: 'add_error', payload: 'Extensões permitidas: jpeg jpg png gif' });
  }

  const nameImage = /[^\/]+$/g.exec(image.path)[0].replace(/\s/g,'') ;

  if(nameImage.length < 6){
    dispatch({ type: 'add_error', payload: 'Nome do avatar inválido.' });
  }

  const data = new FormData()

  data.append('avatar', {
    type: image.mime,
    name: nameImage,
    uri: image.path,
  })

	try {
		const response = await usersAPI.patch(
			'/profile/avatar',
			data,
			{ headers: { 'Authorization': `Bearer ${sessionToken}`, 'Content-Type':'multipart/form-data' } },
		);

    await AsyncStorage.setItem('avatar_url', response.data.user.avatar_url);

    dispatch({ type: 'profileUpdate', user_name: response.data.user.name, user_email:response.data.user.email, avatar_url: response.data.user.avatar_url });
	} catch (err) {
    console.log(err.response)
		dispatch({ type: 'add_error', payload: 'Um erro foi detetado durante o processo de alteração dos seus dados. Tente novamente.' });
	}
};

// error_validateDataProfile
const profileValidationData = (dispatch: any) => async ({ name, email, newPassword, confirmPassword }:
  { name: string, email: string, newPassword: string, confirmPassword: string }) => {
  try {

    const userValidation = await userSchemaProfile.validate({ name, email, newPassword, confirmPassword}, {abortEarly: false});
    return userValidation;

  } catch (error) {
    if(error instanceof Yup.ValidationError){
      const errors = getValidationError(error);

      dispatch({ type: 'error_validateDataProfile', nameError: errors["name"],
        emailError: errors["email"], passwordError: errors["newPassword"] });
    }
  }
};

const setNewTokens = (dispatch: any) =>
  async ({ newUserToken, newAssociationToken, newRefreshToken }: { newUserToken: string, newAssociationToken: string, newRefreshToken: object; }) => {

  if(newUserToken != null){
    await AsyncStorage.setItem('session_token', newUserToken);
  }

  if(newRefreshToken != null){
    await AsyncStorage.setItem('refresh_token', JSON.stringify(newRefreshToken));
    //dispatch({ type: 'refreshToken', session_token: newUserToken });
  }

  dispatch({ type: 'refreshToken', refresh_token: newRefreshToken, session_token: newUserToken, association_token: newAssociationToken });
}

const getTokenAssociation = (dispatch: any) => async (refreshToken: string) => {
	try {
		const response = await usersAPI.post(
			'/token/refresh_associationtoken',
      {
        "refresh_token": refreshToken
      },
			{
        headers: {
          'Content-Type': 'application/json'
        }
      },
		);

    dispatch({ type: 'refreshToken', refresh_token: response.data});
	} catch (err) {
    console.log(err.response);
		dispatch({ type: 'error', payload: err.response.data.message });
	}
};


export const { Provider, Context } = createDataContext(
	userReducer,
	{ signin, signup, signout, profile, updateAvatar, profileValidationData, clearErrorMessage, loadDataStorage, setNewTokens, getTokenAssociation },
	{ errorMessage: '', session_token: null, association_token: null },
);
