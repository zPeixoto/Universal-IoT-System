import styled from 'styled-components/native';
import { Platform } from 'react-native';

export const Container = styled.View`
  margin-top: 120px;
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

export const UserAvatarButton = styled.TouchableOpacity``;

export const UserAvatar = styled.Image`
  width: 140px;
  height: 140px;
  margin-top: 32px;
  margin-bottom: 10px;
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
