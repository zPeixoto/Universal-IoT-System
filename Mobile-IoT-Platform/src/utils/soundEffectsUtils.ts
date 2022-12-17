import Sound from 'react-native-sound';

class soundEffectsUtils{

  static play(nameSound: string): void{
    const notifySound = new Sound(nameSound,'', (error) => {
      if (error) {
        console.log('failed to load the sound', error);
        return;
      }

      notifySound.play((success) => {
        if (success) {
          console.log('successfully finished playing');
        } else {
          console.log('playback failed due to audio decoding errors');
        }
      });
    });
  }

}

export default soundEffectsUtils;
