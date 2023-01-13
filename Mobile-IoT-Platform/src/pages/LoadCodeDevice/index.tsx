import React, { useState, useContext, useEffect } from 'react';

import { PermissionsAndroid, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Context as UserContext } from '../../context/UserContext';
import { Context as DeviceContext } from '../../context/DeviceContext';

import FeatherIcon from 'react-native-vector-icons/Feather';

import Loading from '../../pages/Loading';

import { OTA_UploadService } from '../../services/api';

import arduinoImg from '../../assets/programsImg/arduino.png';
import microPythonImg from '../../assets/programsImg/micropython.png';
import espruinoImg from '../../assets/programsImg/espruino.png';
import espressifImg from '../../assets/programsImg/espressif.png';

import RNFS from 'react-native-fs';

import {
  Container,
  Header,
  ProgramTitle,
  ProgramContainer,
  ProgramButton,
  ProgramsList,
  ProgramName,
  ProgramImage,
  ContainerOptions
} from './styles';

import { Dropdown } from 'react-native-element-dropdown';


const LoadCodeDevice = (props: any) => {
  const userContext = useContext(UserContext);
  const deviceContext = useContext(DeviceContext);

  const [ isFocus, setIsFocus ] = useState(false);
  const [ deviceSelected, setDevice ] = useState('');
  const [ dropDownStatus, dropDownStatusStatus] = useState(false);
  const [ optionsStatus, setoptionsStatus] = useState(false);
  const [ index, setIndex ] = useState(Object);
  const [ loading, setLoading ] = useState(false);

  const loadDevices = async () => {
    await deviceContext.getDevices(userContext.state.user_id, userContext.state.session_token);
  }

  useEffect(() => {
    loadDevices();
  },[])


  return (
    <Container>
      <Header>
        <ProgramTitle>Upload Firmware</ProgramTitle>
      </Header>
      <Dropdown
        style={[styles.container, styles.dropdown, optionsStatus && { opacity: 0.5  }, isFocus && { borderColor: '#0009', borderWidth: 1 }]}
        placeholderStyle={styles.placeholderStyle}
        selectedTextStyle={styles.selectedTextStyle}
        inputSearchStyle={styles.inputSearchStyle}
        data={deviceContext.state.devices}
        maxHeight={200}
        labelField="id"
        valueField="id"
        disable={optionsStatus}
        placeholder={!isFocus ? 'Selecione um dispositivo...' : '...'}
        value={deviceSelected}
        onFocus={() => setIsFocus(true)}
        onBlur={() => setIsFocus(false)}
        onChange={item => {
          dropDownStatusStatus(true)
          setDevice(item.id)
        }}
        renderLeftIcon={() => (
          <FeatherIcon style={styles.icon} color="#0009" name="grid" size={20} />
        )}
      />
      <ProgramsList data={programsList} keyExtractor={program => program.id} numColumns={2} renderItem={({ item: program }) => (
        <ProgramContainer dropDownStatus={!dropDownStatus}>
          <ProgramButton disabled={!dropDownStatus || optionsStatus} onPress={() => {
            setoptionsStatus(true);
            setIndex(program);
          }}>
            {
              index.id == program.id ?
                loading == true ?
                <View style={{flex: 1, margin: 28}}>
                  <Loading text="Aguarde...">
                    { uploadDevice(index, userContext.state.user_id, deviceSelected) }
                  </Loading>
                </View>
                 :
                <View style={{opacity: 1}}>
                  <Text style={{fontSize: 16}}>Tem a certeza?</Text>
                  <ContainerOptions>
                    <TouchableOpacity onPress={() => {
                      setLoading(true);
                    }}>
                      <FeatherIcon color="#4cd473" name="check" size={46} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => {
                      setIndex(0);
                      setoptionsStatus(false);
                    }}>
                      <FeatherIcon color="#ed5645" name="x" size={46} />
                    </TouchableOpacity>
                  </ContainerOptions>
                </View>
              :
              <View style={{ opacity: index ? 0.5 : 1, alignItems: 'center' }}>
                <ProgramImage source={program.image}/>
                <ProgramName>{program.name}</ProgramName>
              </View>
            }
          </ProgramButton>
        </ProgramContainer>
      )}/>
    </Container>
  );
};

export default LoadCodeDevice;

const styles = StyleSheet.create({
  container: {
    marginBottom: 14,
  },
  dropdown: {
    height: 50,
    borderColor: '#DDD9',
    backgroundColor: '#DDD',
    borderWidth: 2,
    borderRadius: 10,
    paddingHorizontal: 16,
  },
  icon: {
    marginRight: 18,
  },
  placeholderStyle: {
    fontSize: 16,
    color: '#0009'
  },
  selectedTextStyle: {
    fontSize: 16,
    color: '#0009'
  },
  inputSearchStyle: {
    height: 10,
    fontSize: 16,
    backgroundColor: '#0047AB'
  },
});

const programsList = [
  {
    id: 1,
    name: "Arduino",
    image: arduinoImg,
    dir_binFiles: "arduino/Ola Arduino"
  },
  {
    id: 2,
    name: "Micropython",
    image: microPythonImg,
    dir_binFiles: "micropython"
  },
  {
    id: 3,
    name: "Espruino",
    image: espruinoImg,
    dir_binFiles: "espruino/2v16"
  },
  {
    id: 4,
    name: "Espressif",
    image: espressifImg
  }
]

const uploadDevice = async (program: any, userId: string, deviceId: string) => {
  const dirExist = await RNFS.exists(`${RNFS.ExternalDirectoryPath}/${program.dir_binFiles}`);

  if(!dirExist){
    await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      {
        title: 'Permission',
        message: 'MyApp needs to access storage.',
        buttonNegative: 'DENY',
        buttonPositive: 'ALLOW',
      },
    ).then(async (granted) => {
      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        RNFS.mkdir(`${RNFS.ExternalDirectoryPath}/${program.dir_binFiles}`);
      }
    });
  }

  const dirAssets = await RNFS.readDirAssets(program.dir_binFiles);

  if(!dirAssets.length){
    return; // ERRO INTERNO
  }else{
    await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      {
        title: 'Permission',
        message: 'MyApp needs to access storage.',
        buttonNegative: 'DENY',
        buttonPositive: 'ALLOW',
      },
    ).then(async (granted) => {
      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        for (const asset of dirAssets) {
          if(!await RNFS.exists(`${RNFS.ExternalDirectoryPath}/${program.dir_binFiles}/${asset.name}`)){
            await RNFS.copyFileAssets(asset.path, RNFS.ExternalDirectoryPath + "/" + program.dir_binFiles + "/" + asset.name);
          }
        }
      }
    });
  }

  let formData = new FormData();

  const data = JSON.stringify({
    userId,
    deviceId,
    "firmwareLanguage": program.name.toLowerCase()
  });

  // const blob = new Blob([data], {type: 'application/json', lastModified: Date.now()});
  for (const asset of dirAssets) {
    formData.append('file', {
      uri: `file://${RNFS.ExternalDirectoryPath}/${asset.path}`,
      name: asset.name,
      type: "application/octet-stream"
    });
    console.log(asset)
  }



  formData.append('data', data);

  try {
    const response = await OTA_UploadService.post('/upload/device', formData,
			{
        headers: {
          'Content-Type': 'multipart/form-data'
        },
      },
    );
    console.log(response)
  } catch (error) {
    console.log(error);
    console.log(error.response.data);
  }
}
