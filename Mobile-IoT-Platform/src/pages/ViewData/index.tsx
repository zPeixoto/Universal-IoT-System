import React, { useState, useContext, useEffect, useMemo, useRef } from 'react';
import { StyleSheet, TextInput, View, Text, ScrollView  } from 'react-native';
import FeatherIcon from 'react-native-vector-icons/Feather';

import { Context as UserContext } from '../../context/UserContext';
import { Context as DeviceContext } from '../../context/DeviceContext';

import Button from '../../components/Button';
import { Dropdown } from 'react-native-element-dropdown';

import socketIO from 'socket.io-client';
import { dataExchangeAPI } from '../../configs/api';

import {
  Container,
  Header,
  Title,
  ContainerDataInput,
  ContainerDataOuput,
  DataInput,
  DataOutput
} from './styles';

const ViewData = () => {
  const userContext = useContext(UserContext);
  const deviceContext = useContext(DeviceContext);

  const [ isFocus, setIsFocus ] = useState(false);
  const [ dataInput, setDataInput ] = useState('');
  const [ dataOuput, setDataOuput ] = useState('');
  const [ deviceSelected, setDevice ] = useState('');

  const scrollViewRef = useRef(null);

  const loadDevices = async () => {
    await deviceContext.getDevices(userContext.state.user_id, userContext.state.session_token);
  }

  const socket = useMemo(() => socketIO(dataExchangeAPI.getUri(), {
    query: {
      user_id: userContext.state.user_id
    }
  }), []);

  useEffect(() => {
    loadDevices();

    socket.on('/data_exchange_user-to-device', ({ content }) => {
      setDataInput(data => data.length > 1000 ? data.substring((content.length + 1)*10) + content + '\n' : data + content + '\n');
    });

    return () => {
      socket.off("/data_exchange_user-to-device");
    };
  },[])


  return(
    <Container>
      <Header>
        <Title>Visualização dos dados</Title>
      </Header>
      <Dropdown
      style={[styles.container, styles.dropdown, { opacity: 0.5  }, isFocus && { borderColor: '#0009', borderWidth: 1 }]}
      placeholderStyle={styles.placeholderStyle}
      selectedTextStyle={styles.selectedTextStyle}
      inputSearchStyle={styles.inputSearchStyle}
      data={deviceContext.state.devices}
      maxHeight={200}
      labelField="id"
      valueField="id"
      placeholder={!isFocus ? 'Selecione um dispositivo...' : '...'}
      value={deviceSelected}
      onFocus={() => setIsFocus(true)}
      onBlur={() => setIsFocus(false)}
      onChange={item => {
        setDevice(item.id);
      }}
      renderLeftIcon={() => (
        <FeatherIcon style={styles.icon} color="#0009" name="grid" size={20} />
      )}
      />
      <ContainerDataInput>
        <ScrollView ref={scrollViewRef} onContentSizeChange={() => scrollViewRef.current?.scrollToEnd()}
          onScroll={({ nativeEvent }) => {
            //console.log(nativeEvent.contentOffset.y)
            // scrollViewRef.current?.scrollTo({
            //   y: 999999,
            //   x: 0,
            //   animated: false,
            // });

          }}>
          <DataInput>{dataInput}</DataInput>
        </ScrollView>
      </ContainerDataInput>
      <ContainerDataOuput>
        <DataOutput placeholder={"Introduzir texto"} style={{textAlignVertical: "top"}} deviceSelected={!deviceSelected} editable={!!deviceSelected} multiline={true} onChangeText={(val) => setDataOuput(val)} value={dataOuput}/>
        <Button style={{ maxWidth: 100, height: 80, marginTop: 0, opacity: !deviceSelected ? 0.5 : 1 }} disabled={!deviceSelected} text="Enviar" onPress={() => {
          socket.emit("message", { userId: userContext.state.user_id, deviceId: deviceSelected, content: dataOuput });
        }} />
      </ContainerDataOuput>
    </Container>
  )
}

export default ViewData;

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
