import styled from 'styled-components/native';
import { Platform } from 'react-native';

export const Container = styled.View`
  margin-top: 20px;
  flex: 1;
  align-items: center;
  justify-content: center;
  padding: 0 30px ${Platform.OS === 'android' ? 150 : 40}px;
`;

export const Title = styled.Text`
  font-size: 20px;
  color: #111;
  font-family: 'RobotoSlab-Medium';
  margin: 24px 0 24px;
`;

export const UserAvatarButton = styled.TouchableOpacity`
  margin-top: 32px;
`;

export const UserAvatar = styled.Image`
  width: 130px;
  height: 130px;
  border-radius: 98px;
  align-self: center;
`;
