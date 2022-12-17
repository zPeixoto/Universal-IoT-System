import 'react-native-gesture-handler';

import React from 'react';
import { View, StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';

import Routes from './routes/';
import { Provider as UserProvider } from './context/UserContext';

const App = () => (
  <UserProvider>
    <NavigationContainer>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      <View style={{ flex: 1, backgroundColor: '#FFFF' }}>
        <Routes />
      </View>
    </NavigationContainer>
  </UserProvider>
);

export default App;
