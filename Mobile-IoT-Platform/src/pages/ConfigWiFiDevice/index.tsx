import React, { useState, useContext, useEffect } from 'react';
import FeatherIcon from 'react-native-vector-icons/Feather';
import Input from '../../components/Input';
import Button from '../../components/Button';

import { Image, StyleSheet, Text, View, PermissionsAndroid } from 'react-native';

import wifiLogo from '../../assets/wifiLogo.png';

import Loading from '../Loading';

import { Dropdown } from 'react-native-element-dropdown';

import WifiManager from "react-native-wifi-reborn";

import { Context as UserContext } from '../../context/UserContext';
import { deviceIP } from '../../services/devices';

import { RefreshAssociationToken } from '../../utils/refreshTokenUtils';

import { AxiosError } from 'axios';

import {
  Container,
  Icon
} from './styles';


interface ConfigWiFiDeviceProps {
  navigation: any;
}

const ConfigWiFiDevice: React.FC<ConfigWiFiDeviceProps> = (props) => {
  const [ isLoading, setIsLoading ] = useState(false);
  const [ title, setTitle ] = useState('');
  const [ hasButton, setHasButton ] = useState(false);
  const [ wichIcon, setWhichIcon ] = useState<string[]>([]);

  const [ ssid, setSSID ] = useState('');
  const [ password, setPassword ] = useState('');

  const [isFocus, setIsFocus] = useState(false);

  const userContext = useContext(UserContext);

  const setStatus = (icon: [string, string], message: string, timeout: number) => {
    setWhichIcon(icon);
    setTitle(message);

    setTimeout(() => {
      setHasButton(true);
    }, timeout);
  }

  useEffect(() => {
    if(isLoading) {
      props.navigation.setOptions({ headerShown: false });
    }
  }, [isLoading]);


  if(isLoading){
    return(
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', margin: 18}}>
        { wichIcon.length !== 0 ?
          <>
            <Icon size={40} name={wichIcon[0]} style={{color: wichIcon[1]}}/>
            <Text style={{textAlign: 'center', fontSize: 15, lineHeight: 20}}>{title}</Text>
            { hasButton === true ? <Button text={"Voltar"} style={{width: 200, marginTop: 60}} onPress={() => { props.navigation.navigate("Devices") }}/> : null }
          </>
          :
          <>
            <Loading text={title}/>
            { hasButton === true ? <Button text={"Voltar"} style={{width: 200, marginTop: 60}} onPress={() => { props.navigation.navigate("Devices") }}/> : null }
          </>
        }
      </View>
    )
  }

  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

  const ConnectToNetwork = async (ssid_device: string) => {
    try {
      //const response = await RefreshAssociationToken(userContext.state.refresh_token.id);
      //await userContext.setNewTokens(response.data);

      setTitle("A conectar-se ao dispositivo...");

      await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location permission is required for WiFi connections',
          message:
            'This app needs location permission as this is required  ' +
            'to scan for wifi networks.',
          buttonNegative: 'DENY',
          buttonPositive: 'ALLOW',
        }
        ).then(async (granted) => {
          if(granted === PermissionsAndroid.RESULTS.GRANTED){
            let seconds = 0;
            try {
              await WifiManager.connectToProtectedSSID(ssid_device, "", false);
            } catch (error) {
              setStatus(
                ['x-circle', 'red'],
                "A conexão com o AP falhou. Esqueça a rede " + ssid_device + " nas definições do seu telemóvel e repita o processo.",
                2000
              );
            }

            // Verificar se está conectado
            while(!(await WifiManager.getCurrentWifiSSID() === ssid_device && await WifiManager.connectionStatus())){
              await delay(1000);
              seconds++;
              if(seconds == 20) throw null;
              console.log(seconds)
            }

            setTitle("A configurar o dispositivo...");

            try {
              const response = await deviceIP.post(
                '/connection',
                {
                  ssid,
                  password,
                  deviceAssociationToken: "aaa"
                },
                {
                  headers: {
                    'Content-Type': 'application/json'
                  },
                  timeout: 5000
                },
              );

              // Caso o dispositivo responda com sucesso na conexão, é então exibido no ecrã a mensagem abaixo.
              setStatus(
                ['check-circle', 'green'],
                response.data.message,
                2000
              )
            }catch(error){ // Caso o dispositivo não responda, é exibido no ecrã a mensagem abaixo.
              const err = error as AxiosError<string>;
              console.log(err.response?.data);
              if(err.response?.status === 400){
                setStatus(
                  ['x-circle', 'red'],
                  err.response?.data.message,
                  2000
                );
              }else{
                setStatus(
                  ['x-circle', 'red'],
                  "O dispositivo não responde. Por favor, verifique se o dispositivo está a funcionar corretamente.",
                  2000
                );
              }
            }
          }else{
            setStatus(
              ['x-circle', 'red'],
              "Permissão de localização não foi concedida. É necessário para conectar-se à rede.",
              2000
            );
          }
        })
    }catch (error) { // Exceção é lançada sempre que a conexção com a rede gerada pelo dispositivo falhe.
      const err = error as AxiosError<string>;
      console.log(err.response?.data);
      setStatus(
        ['x-circle', 'red'],
        "Ocorreu um erro durante o processo de associação do dispositivo. Tente novamente.",
        2000
      );
     }
  }

  return (
    <Container>
      <Image source={wifiLogo} style={{width: 150, height: 150, alignSelf: 'center'}}/>
      <View style={styles.container}>
        <Dropdown
            style={[styles.dropdown, isFocus && { borderColor: '#FFD302', borderWidth: 2 }]}
            placeholderStyle={styles.placeholderStyle}
            selectedTextStyle={styles.selectedTextStyle}
            inputSearchStyle={styles.inputSearchStyle}
            data={props.route.params.wifiList}
            maxHeight={200}
            labelField="SSID"
            valueField="SSID"
            placeholder={!isFocus ? 'SSID' : '...'}
            value={ssid}
            onFocus={() => setIsFocus(true)}
            onBlur={() => setIsFocus(false)}
            onChange={item => {
              setSSID(item.SSID);
              setIsFocus(false);
            }}
            renderLeftIcon={() => (
              <FeatherIcon style={styles.icon} color="white" name="wifi" size={20} />
            )}
          />
      </View>
      <Input
        name="password"
        icon="lock"
        placeholder="Senha"
        secureTextEntry
        returnKeyType="send"
        onChangeText={(val) => setPassword(val)}
        value={password}
        onSubmitEditing={()=>{}}
      />
      <Button text="Seguinte" onPress={() => {
        setIsLoading(true);
        ConnectToNetwork(props.route.params.deviceSSID_Selected);
      }}/>
    </Container>
  );
};


const styles = StyleSheet.create({
  container: {
    paddingBottom: 16,
  },
  dropdown: {
    height: 60,
    borderColor: '#000',
    backgroundColor: '#0047AB',
    borderWidth: 2,
    borderRadius: 10,
    paddingHorizontal: 16,
  },
  icon: {
    marginRight: 18,
  },
  placeholderStyle: {
    fontSize: 16,
    color: '#FFF9'
  },
  selectedTextStyle: {
    fontSize: 16,
    color: '#FFFF'
  },
  inputSearchStyle: {
    height: 10,
    fontSize: 16,
    backgroundColor: '#0047AB'
  },
});

export default ConfigWiFiDevice;
