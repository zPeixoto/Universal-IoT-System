import styled from 'styled-components/native';
import FeatherIcon from 'react-native-vector-icons/Feather';

interface title {
  setColor: string
}

interface notificationContainer {
  backgroundColor: string
  borderColor: string
}

export const Container = styled.View`
  margin-top: 50px;
  flex: 1;
  padding: 12px 10px 12px;
`;

export const Header = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin: 0px 10px;
`;

export const NotificationListTitle = styled.Text`
  font-size: 24px;
  color: #000;
  font-family: 'RobotoSlab-Medium';
`;

export const NotificationList = styled.FlatList`

`;

export const NotificationContainer = styled.View<notificationContainer>`
  align-items: center;
  flex-direction: row;
  padding: 18px;
  border-radius: 10px;
  background: ${props => props.backgroundColor ? props.backgroundColor : "#e8e8e8"};
  margin: 0px 10px;
  margin-top: 14px;
  border-color: ${props => props.borderColor ? props.borderColor : "#000"}
  border-width: 2px;
`;

export const Content = styled.Text`
  color: #000;
  font-size: 14px;
  font-family: 'RobotoSlab-Regular';
`;

export const Icon = styled(FeatherIcon)`
  font-size: 45px;
  margin-right: 14px;
`;

export const InfoContainer = styled.View`
  flex-direction: column;
  flex: 1;
`;

export const Title = styled.Text<title>`
  font-family: 'RobotoSlab-Medium';
  font-size: 18px;
  color: ${props => props.setColor};
  font-weight: bold;
`;

export const HeaderContainer = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 7px;
`;

export const TimeValue = styled.Text`
  flex-direction: row;
  color: #6b6b6b;
  font-weight: bold;
  font-size: 12px;
  margin-left: 10px;
`;
