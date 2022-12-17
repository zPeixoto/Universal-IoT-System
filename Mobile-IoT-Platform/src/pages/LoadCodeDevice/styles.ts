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

export const ProgramTitle = styled.Text`
  font-size: 24px;
  color: #000;
  font-family: 'RobotoSlab-Medium';
`;

export const ProgramsList = styled.FlatList``;

export const ProgramContainer = styled.View`
  position: relative;
  width: 50%;
  padding: 5px;
  opacity: ${ props => props.dropDownStatus ? 0.5 : 1}
`;

export const ProgramButton = styled.TouchableOpacity`
  background: #FEFCFB;
  align-items: center;
  border: 1px;
  border-color: #DDD;
  padding: 40px 0px;
`;

export const ProgramImage = styled.Image`
  width: 80px;
  height: 80px;
  margin-bottom: 10px;
`;

export const ProgramName = styled.Text`
  font-family: 'RobotoSlab-Medium';
  font-size: 16px;
  color: #222222;
`;

export const ContainerOptions = styled.View`
  flex-direction: row;
  margin: 22px 0px;
  justify-content: space-between;
  align-items: center
  width: 115px;
`;

