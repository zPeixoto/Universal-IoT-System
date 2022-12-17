import styled from 'styled-components/native';

export const Container = styled.View`
  margin-top: 30px;
  flex: 1;
  justify-content: center;
  padding: 0 15px;
`;

export const Header = styled.View`
  margin-top: 15px;
  margin-bottom: 20px;
`;

export const Title = styled.Text`
  font-size: 24px;
  color: #000;
  font-family: 'RobotoSlab-Medium';
`;

export const ContainerDataInput = styled.View`
  border: 1px;
  border-radius: 8px;
  height: 300px;
  padding: 6px;
  margin-bottom: 12px;
`;

export const DataInput = styled.Text`

`;

export const ContainerDataOuput = styled.View`
  flex-direction: row;
  justify-content: space-between;
`;

export const DataOutput = styled.TextInput`
  border: 1px;
  border-radius: 8px;
  padding: 8px;
  height: 80px;
  width: 220px;
  opacity: ${ props => props.deviceSelected ? 0.5 : 1}
`;

