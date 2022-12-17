import styled from 'styled-components/native';
import FeatherIcon from 'react-native-vector-icons/Feather';

interface IIcon{
  isFocused: boolean;
}

export const Container = styled.View`
  position: relative;
  justify-content: center;
  align-items: center;
`;

export const Badge = styled.Text`
  position: absolute;
  font-family: 'RobotoSlab-Medium';
  top: -16px;
  right: -5px;
  background: #CCB100;
  width: 24px;
  height: 24px;
  color: #FFF;
  text-align: center;
  text-align-vertical: center
  font-size: 12px;
  border-radius: 20px;
  border: 1px;
  border-color: #FFFF;
`;

export const Icon = styled(FeatherIcon)<IIcon>`
  color: ${ props => props.isFocused ? '#032AAA' : '#708090' }
`;

