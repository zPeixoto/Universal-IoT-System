import React, { useState, useContext, useEffect } from 'react';

import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Context as UserContext } from '../../context/UserContext';
import { Context as DeviceContext } from '../../context/DeviceContext';

import FeatherIcon from 'react-native-vector-icons/Feather';

import Loading from '../../pages/Loading';

import arduinoImg from '../../assets/programsImg/arduino.png';
import microPythonImg from '../../assets/programsImg/micropython.png';
import espruinoImg from '../../assets/programsImg/espruino.png';
import espressifImg from '../../assets/programsImg/espressif.png';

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
  const [ index, setIndex ] = useState(0);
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
            setIndex(program.id);
          }}>
            {
              index == program.id ?
                loading == true ?
                <View style={{flex: 1, margin: 28}}>
                  <Loading text="Aguarde..."/>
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
    image: arduinoImg
  },
  {
    id: 2,
    name: "Micropython",
    image: microPythonImg
  },
  {
    id: 3,
    name: "Espruino",
    image: espruinoImg
  },
  {
    id: 4,
    name: "Espressif",
    image: espressifImg
  }
]

