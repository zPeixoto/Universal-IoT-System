import styled from 'styled-components/native';
import { Platform } from 'react-native';

export const Container = styled.View`
  margin-top: 50px;
  flex: 1;
  justify-content: center;
  padding: 0 30px ${Platform.OS === 'android' ? 150 : 40}px;
  position: relative;
`;

export const Title = styled.Text`
  font-size: 20px;
  color: #111;
  font-family: 'RobotoSlab-Medium';
  margin-bottom: 18px;
  text-align: center;
`;

export const UserAvatarButton = styled.TouchableOpacity`
  margin-top: 32px;
`;

export const UserAvatar = styled.Image`
  width: 150px;
  height: 150px;
  border-radius: 98px;
  align-self: center;
`;

export const ErrorMessage = styled.Text`
  color: #c53030;
  font-size: 16px;
  font-family: 'RobotoSlab-Regular';
  margin-top: -5px
  margin-bottom: 10px;
  align-self: center;
`;

export const ButtonContainer = styled.View`
  flex-direction: row;
  justify-content: space-between;
`;
