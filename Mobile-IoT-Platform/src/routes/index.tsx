import React, {useState, useContext, useEffect} from 'react';
import AuthRoutes from './auth.routes';
import AppRoutes from './app.routes';

import Loading from '../pages/Loading';

import { Provider as NotificationProvider } from '../context/NotificationContext';
import { Provider as DeviceProvider } from '../context/DeviceContext';

import { Context as UserContext } from '../context/UserContext';

const Routes = () => {
  const [ isLoading, setIsLoading ] = useState(true);
  const { state, loadDataStorage } = useContext(UserContext);

  useEffect(() => {
    loadDataStorage();
  }, [isLoading]);

  if(isLoading){
    setTimeout(() => {
      setIsLoading(false);
    }, 500);

    return <Loading/>;
  }

  return state.session_token ?
      <NotificationProvider>
          <DeviceProvider>
            <AppRoutes/>
          </DeviceProvider>
      </NotificationProvider>
    : <AuthRoutes/>
};

export default Routes;
