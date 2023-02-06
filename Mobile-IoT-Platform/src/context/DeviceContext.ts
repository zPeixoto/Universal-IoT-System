import createDataContext from './createDataContext';
import { dataExchangeAPI } from '../configs/api';

// Função Reducer
const deviceReducer = (state: any, action: any) => {
	switch (action.type) {
    case 'allDevices':
      return { errorMessage: "", devices: action.devices };
    case 'error':
      return { ...state, errorMessage: action.payload, devices: [] };
    case 'clear_error_message':
      return { ...state, errorMessage: "" };
    default:
      return state;
	}
};

const getDevices = (dispatch: any) => async (userId: string, sessionToken: string) => {
	try {
		const response = await dataExchangeAPI.get(
			'/device/filter/userid/' + userId,
			{
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer '+ sessionToken
        }
      },
		);
    //console.log(response);
    dispatch({ type: 'allDevices', devices: response.data});
	} catch (err) {
    //console.log(err.response.data);
		dispatch({ type: 'error', payload: err.response.data.message });
	}
};

const unlinkDevice = (dispatch: any) => async (deviceId: string, sessionToken: string) => {
	try {
		const response = await dataExchangeAPI.put(
			'/device/unlink',
      {
        id: deviceId
      },
			{
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer '+ sessionToken
        }
      },
		);

    dispatch({ type: 'allDevices', devices: response.data});
	} catch (err) {
    //console.log(err.response.data)
		dispatch({ type: 'error', payload: err.response.data });
	}
};

export const { Provider, Context } = createDataContext(
  deviceReducer,
	{ getDevices, unlinkDevice },
	{ errorMessage: '', devices: [] },
);
