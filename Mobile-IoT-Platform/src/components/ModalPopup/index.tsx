import React from 'react';
import { View, Modal, StyleSheet } from 'react-native';
import { Title, BackButton } from './styles';

interface ModalProps {
  visible: boolean;
  title: string;
}

const ModalPopup = ({ visible, title }: ModalProps) => {
  <Modal statusBarTranslucent animationType="slide" transparent visible={visible}>
    <View style={styles.modalBackGround}>
      <View style={styles.modalContainer}>
        <Title>{title}</Title>
        <Input
          secureTextEntry
          name="old_password"
          icon="lock"
          returnKeyType="send"
          value={password}
          onChangeText={(newval) => setPassword(newval)}
          onSubmitEditing={() => {}}
        />
        {state.errorMessage ? <ErrorMessage>{state.errorMessage}</ErrorMessage> : null}
        <Button text="Confirmar" onPress={() => {
          submitProfile({ name, email, password, newPassword, confirmPassword, sessionToken: state.session_token })
          //setShowModal(false);
          }} />
      </View>
    </View>
  </Modal>
};

export default ModalPopup;

const styles = StyleSheet.create({
  modalBackGround:{
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modalContainer: {
    width: '80%',
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderRadius: 20,
    elevation: 20
  }
})
