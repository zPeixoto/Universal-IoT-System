import styled from 'styled-components/native';
import FeatherIcon from 'react-native-vector-icons/Feather';

export const Container = styled.View`
  flex: 1;
  justify-content: center;
`;

export const Header = styled.View`
  color: 'rgba(255, 2, 0, 0.8)';
  background-color: 'rgba(209, 209, 209, 0.8)';
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 40px;
  flex-direction: row;
`;

export const DeviceContainer = styled.View`
  padding: 20px;
  position: relative;
  border-radius: 10px;
  background-color: #FEFCFB;
  margin-bottom: 16px;
  flex-direction: row;
  align-items: center
  justify-content: space-between;
`;

export const DeviceName = styled.Text`
  font-family: 'RobotoSlab-Medium';
  font-size: 18px;
  color: #222222;
`;

export const DeviceList = styled.FlatList`

`;

export const DeviceImage = styled.Image`
  width: 85px;
  height: 85px;
`;


export const DeviceAddButton = styled.TouchableOpacity`
  position: absolute;
  right: 30px;
  bottom: 30px;

  width: 60px;
  height: 60px;

  background-color: #0047AB;
  border-color: #FFD302;
  border-radius: 60px;
  border-width: 0px;
  justify-content: center;
  align-items: center;

`;

export const ButtonText = styled.Text`
  color: #FFD302;
  font-size: 40px;
`;


export const Icon = styled(FeatherIcon)`
  color: #B3001B;
`;

export const Title = styled.Text`
  font-size: 20px;
  color: #111;
  font-family: 'RobotoSlab-Medium';
  margin-bottom: 18px;
  text-align: center;
`;

export const ButtonContainer = styled.View`
  flex-direction: row;
  justify-content: space-between;
`;

// Modal Component
export const ModalBackground = styled.View`
  flex: 1;
  background-color: 'rgba(0, 0, 0, 0.8)';
  justify-content: center;
  align-items: center;
`;

export const ModalContainer = styled.View`
  width: 80%;
  background-color: white;
  padding-horizontal: 20px;
  padding-vertical: 20px;
  border-radius: 20px;
`;
