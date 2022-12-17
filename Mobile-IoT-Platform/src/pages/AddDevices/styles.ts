import styled from 'styled-components/native';

export const Container = styled.View`
  flex: 1;
  align-items: center
`;

export const Header = styled.View`
  color: 'rgba(255, 2, 0, 0.8)'
  backgroundColor: 'rgba(209, 209, 209, 0.8)'
  align-items: center
  justify-content: center
  width: 100%
  height: 40px
  flex-direction: row
`;

export const DeviceList = styled.FlatList``;

export const DeviceContainer = styled.TouchableOpacity`
  padding: 20px;
  flex-direction: column
  align-items: center
  justify-content: center
`;


export const DeviceImage = styled.Image`
  margin-bottom: 5px;
`;
