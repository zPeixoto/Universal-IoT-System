import React, { useContext } from 'react';
import Button from '../../components/Button';
import { Context as UserContext } from '../../context/UserContext';

import {
  Container,
  Title,
  UserAvatarButton,
  UserAvatar
} from './styles';


const Dashboard = ({ navigation } : { navigation: any }) => {
  const { state, signout } = useContext(UserContext);

  return (
    <>
      <Container>
        <UserAvatarButton onPress={() => {}}>
          <UserAvatar source={{ uri: `${ state.avatar_url }`}} />
        </UserAvatarButton>
        <Title>Olá {state.user_name}</Title>

        <Button text="Perfil" onPress={() => { navigation.navigate("Profile") }} />
        <Button text="Dispositivos" onPress={() => { navigation.navigate("Devices") }} />
        <Button text="Terminar Sessão" onPress={() => signout()} />
      </Container>
    </>
  );
};

export default Dashboard;
