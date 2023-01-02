import React, { useContext, useMemo, useEffect } from 'react';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import TabNavigator from '../components/TabNavigator';
import { NOTIFICATIONS_SERVICE } from "react-native-dotenv";
import Profile from '../pages/Profile';
import Devices from '../pages/Devices';
import AddDevices from '../pages/AddDevices';
import ConfigWiFiDevice from '../pages/ConfigWiFiDevice';
import Dashboard from '../pages/Dashboard';
import Loading from '../pages/Loading';
import NotificationNavigator from '../pages/Notifications';
import LoadCodeDeviceNavigator from '../pages/LoadCodeDevice';
import ViewDataNavigator from '../pages/ViewData';
import { Context as NotificationContext } from '../context/NotificationContext';
import { Context as UserContext } from '../context/UserContext';
import socketIO from 'socket.io-client';
import soundEffectsUtils from '../utils/soundEffectsUtils';

const HomeStack = createStackNavigator();

function HomeNavigator() {
  return (
    <HomeStack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: '#FFFF' },
    }}>
      <HomeStack.Screen name="Dashboard" component={Dashboard} />
      <HomeStack.Screen name="Profile" component={Profile} options={{ title: 'Alterar de Perfil', headerShown: true }}/>
      <HomeStack.Screen name="Devices" component={Devices} options={{ title: 'Dispositivos', headerShown: true }}/>
      <HomeStack.Screen name="AddDevices" component={AddDevices} options={{ title: 'Adicionar um dispositivo', headerShown: true }}/>
      <HomeStack.Screen name="ConfigWiFiDevice" component={ConfigWiFiDevice} options={{ title: 'Selecionar Rede Wi-Fi', headerShown: true }}/>
      <HomeStack.Screen name="Loading" component={Loading}/>

    </HomeStack.Navigator>
  );
}

const Tab = createBottomTabNavigator();

const AppRoutes = () =>{

  const { state: stateNotification , getNotificationsWebSocket } = useContext(NotificationContext);
  const { state: stateUser } = useContext(UserContext);

  const socket = useMemo(() => socketIO(NOTIFICATIONS_SERVICE, {
    query: {
      user_id: stateUser.user_id,
      inlast: "48"
    }
  }), []);

  useEffect(() => {
    (async () => {
      socket.on('message', async ({ notifications, unixTimeStamp }) => {
        await getNotificationsWebSocket(notifications, unixTimeStamp)
        .then(soundEffectsUtils.play("notify.mp3"));

      });
      socket.on('notification', async ({ notifications, unixTimeStamp }) => {
        await getNotificationsWebSocket(notifications, unixTimeStamp)
        .then(soundEffectsUtils.play("notify.mp3"))
      })})();
  },[]);

  return(
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarShowLabel: false
    }}
  >
    <Tab.Screen name="HomeNavigator" component={HomeNavigator} options={
      ({ route }) => ({tabBarStyle: ((route) => {
        const routeName = getFocusedRouteNameFromRoute(route) ?? ""
        if (routeName === 'Loading') {
          return { display: "none" }
        }
        return
      })(route),
      tabBarIcon: ({ focused }) => <TabNavigator text="HOME" icon="home" isFocused={focused}/>
    })} />

    <Tab.Screen name="ViewDataNavigator" component={ViewDataNavigator} options={{
      tabBarIcon: ({ focused }) => <TabNavigator text="DATA" icon="database" isFocused={focused} />
    }}/>

    <Tab.Screen name="LoadCodeDeviceNavigator" component={LoadCodeDeviceNavigator} options={{
      tabBarIcon: ({ focused }) => <TabNavigator text="LOAD" icon="code" isFocused={focused} />
    }}/>

    <Tab.Screen name="NotificationNavigator" component={NotificationNavigator} options={{
      tabBarIcon: ({ focused }) => <TabNavigator text="NOTIF" icon="bell" countNotification={stateNotification.notificationsUnread} isFocused={focused} />
    }}/>
  </Tab.Navigator>
)};

export default AppRoutes;
