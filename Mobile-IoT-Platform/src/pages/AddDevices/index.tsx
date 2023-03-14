import React, { useState, useEffect } from 'react';
import { Text, Dimensions, ActivityIndicator, PermissionsAndroid  } from 'react-native';

import {
  Container,
  DeviceList,
  DeviceContainer,
  DeviceImage,
  Header
} from './styles';

import deviceImg from '../../assets/device.png';
import WifiManager from "react-native-wifi-reborn";

const AddDevices = ({ navigation } : { navigation: any }) => {
  let devicesList: any[] = [];
  let myinterval: any;
  const { height, width } = Dimensions.get("screen");
  const [ devices, setDevices] = useState<WifiManager.WifiEntry[]>([])
  const [ wifiList, setWifiList] = useState<WifiManager.WifiEntry[]>([])

  useEffect(() => {
    const myFunction = async() => {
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
          let wifiList = await WifiManager.reScanAndLoadWifiList(); //wifiList will be Array<WifiEntry>
          wifiList.forEach(elementWifiList => {
            if(elementWifiList.capabilities === "[ESS]" && elementWifiList.SSID.substring(0,6) === "Master"){
              devicesList.find(network => network.SSID == elementWifiList.SSID) ? null : devicesList.push(elementWifiList)
            }
          });

          setDevices(devicesList);
          setWifiList(wifiList);
          //console.log(devicesList)
          devicesList=[]
        }else{
          clearInterval(myinterval)
          navigation.navigate("Dashboard")
        }
      });
    }

    myFunction();

    myinterval = setInterval(() => {
      myFunction();
    }, 10000)

    // Atua no momento em que o utilizador muda de página
    return () => {
      setDevices([]);
      clearInterval(myinterval);
    }
  }, []);

  return (
    <Container>
      <Header>
        <ActivityIndicator size="small" color="#000"/>
        <Text style={{fontSize: 16, marginLeft: 10}}>À procura de dispositivos próximos</Text>
      </Header>
      <DeviceList numColumns={2} data={devices} keyExtractor={item => item.BSSID} renderItem={({ item: device }) => (
        <DeviceContainer onPress={() => { navigation.navigate("ConfigWiFiDevice",  {
          wifiList: wifiList.filter(element => {
              if(element.SSID != "(hidden SSID)" && element.SSID.substring(0,6) != "Master"){
                return element
              }
            }),
            deviceSSID_Selected: device.SSID
          })
        }}>
          <DeviceImage style={{height: (height-300) / 2, width: (width-130) / 2}} source={deviceImg}/>
          <Text>{device.SSID}</Text>
        </DeviceContainer>
      )}/>
    </Container>
  );
};

export default AddDevices;
