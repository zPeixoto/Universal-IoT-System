import * as Yup from "yup";
import { TextInput } from "../components/Input/styles";

export const userSchemaSignIn = Yup.object().shape({
  email: Yup.string().email().required("Introduza o seu e-mail"),
  password: Yup.string().min(8).max(32).required("Introduza a sua senha (min. 8 dígitos)")
});

export const userSchemaSignUp = Yup.object().shape({
  name: Yup.string().required(),
  email: Yup.string().email().required(),
  password: Yup.string().min(8).max(32).required()
});

export const userSchemaProfile = Yup.object().shape({
  name: Yup.string().min(3, 'No minimo 3 caracteres').required('Campo obrigatório'),
  email: Yup.string().lowercase().email('Email não é válido').required('Campo obrigatório'),
  newPassword: Yup.string().when("confirmPassword", {
    is: (confirmPassword: Yup.StringSchema) => !!confirmPassword,
    then: Yup.string().matches(/(?=.*[a-z])/, 'Deve conter pelo menos uma letra minúscula')
    .matches(/(?=.*[A-Z])/, 'Deve conter pelo menos uma letra maiúscula')
    .matches(/(?=.*[0-9])/, 'Deve conter pelo menos um número')
    .min(8, 'No minimo 8 caracteres'),
  }).test('passwords-match', 'Senhas não são iguais', function(value){
    return this.parent.confirmPassword === value
  }),
  confirmPassword: Yup.string()
})

/*
when("newPassword", {
  is: (newPassword: Yup.StringSchema) => !!newPassword,
  then: Yup.string().matches(/(?=.*[a-z])/, 'Deve conter pelo menos uma letra minuscula')
  .matches(/(?=.*[A-Z])/, 'Deve conter pelo menos uma letra maiuscula')
  .matches(/(?=.*[0-9])/, 'Deve conter pelo menos um numero')
   .min(8, 'No minimo 8 caracteres'),
  }).test('passwords-match', 'Passwords must match', function(value){
    return this.parent.newPassword === value
  })
*/
