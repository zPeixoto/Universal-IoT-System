import React, { useState, useContext, useEffect } from 'react';
import FeatherIcon from 'react-native-vector-icons/Feather';
import Input from '../../components/Input';
import Button from '../../components/Button';

import { Image, StyleSheet, Text, View, PermissionsAndroid } from 'react-native';

import Loading from '../../pages/Loading';

import wifiLogo from '../../assets/wifiLogo.png';

import { Dropdown } from 'react-native-element-dropdown';

import WifiManager from "react-native-wifi-reborn";

import { Context as UserContext } from '../../context/UserContext';
import { deviceIP } from '../../services/devices';

import { RefreshAssociationToken } from '../../utils/refreshTokenUtils';

import {
  Container,
  Icon
} from './styles';


const ConfigWiFiDevice = (props: any) => {
  const [ isLoading, setIsLoading ] = useState(false);
  const [ title, setTitle ] = useState('');
  const [ hasButton, setHasButton ] = useState(false);
  const [ wichIcon, setWichIcon ] = useState('');

  const [ ssid, setSSID ] = useState('');
  const [ password, setPassword ] = useState('');

  const [isFocus, setIsFocus] = useState(false);

  const userContext = useContext(UserContext);

  if(isLoading){
    return(
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', margin: 18}}>
        { wichIcon ?
          <>
            <Icon size={40} name={wichIcon}/>
            <Text style={{textAlign: 'center', fontSize: 15, lineHeight: 20}}>{title}</Text>
            { hasButton === true ? <Button text={"Voltar"} style={{width: 200, marginTop: 70}} onPress={() => { props.navigation.navigate("Devices") }}/> : null }
          </>
          :
          <>
            <Loading text={title}/>
            { hasButton === true ? <Button text={"Voltar"} style={{width: 200, marginTop: 70}} onPress={() => { props.navigation.navigate("Devices") }}/> : null }
          </>
        }

      </View>
    )
  }

  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

  const ConnectToNetwork = async (ssid_device: string) => {
    try {
      const response = await RefreshAssociationToken(userContext.state.refresh_token.id);
      await userContext.setNewTokens(response.data);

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
        //   //const network = await WifiManager.isRemoveWifiNetwork(ssid);
          console.log(ssid_device)
          if(granted === PermissionsAndroid.RESULTS.GRANTED){
            let seconds = 0;
            try {
              await WifiManager.connectToProtectedSSID(ssid_device, "", false);
            } catch (error) {
              throw "A conexão com o AP falhou. Esqueça a rede " + ssid_device + " nas definições do sue te repita o processo.";
            }

            //Verificar se está conectado
            while(!(await WifiManager.connectionStatus())){
              await delay(1000);
              seconds++;
              if(seconds == 20)
                throw null;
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
                  }
                },
              );

              if(response.status == 201){
                setWichIcon('checkcircleo')
                setTitle(response.data.message);
                setTimeout(function () {
                  setHasButton(true);
                }, 3000);
              }
            }catch(err){
              throw err.response.data.message
            }

           }else{
            throw "É necessário fornecer as premissões solicitadas no processo de associação do dispositivo. Tente novamente.";
           }
         })
    } catch (err: any) {
      setWichIcon('x-circle');

      if(err)
        setTitle(err);
      else
        setTitle("Ocorreu um erro durante o processo de associação do dispositivo. Tente novamente.");

      WifiManager.disconnect();
      console.log(err);

      setTimeout(function () {
        setHasButton(true);
      }, 5000);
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
        setTitle("A conectar-se ao dispositivo...");
        setIsLoading(true);
        ConnectToNetwork(props.route.params.deviceSSID_Selected);
      }}/>
    </Container>
  );
};

export default ConfigWiFiDevice;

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

