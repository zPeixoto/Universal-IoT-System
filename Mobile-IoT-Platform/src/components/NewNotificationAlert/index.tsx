import React from 'react';
import { useEffect } from 'react';
import { Animated, View } from 'react-native';
import { } from './styles';

interface NewNotificationAlertProps {
  colorNotification: string;
}


const NewNotificationAlert = ({ colorNotification } : NewNotificationAlertProps ) => {

  const AnimatedValue = new Animated.Value(0);
  const OpacityValue = new Animated.Value(1);

  // circleAnimated
  Animated.loop(
    Animated.parallel([
      Animated.timing(AnimatedValue,{
        toValue: 1,
        duration: 2000,
        useNativeDriver: false
      }),
      Animated.timing(OpacityValue,{
        toValue: 0,
        duration: 2000,
        useNativeDriver: false
      }),
    ]),
  ).start()

  return (
    <View style={{position: "absolute", top: -21, left: -21 }}>
      <Animated.View style={{
          width: 50,
          height: 50,
          backgroundColor: colorNotification,
          borderRadius: 50,
          top: 6.5,
          left: 6.6,
          position: "absolute",
          opacity: OpacityValue,
          transform: [{ scale: AnimatedValue }]
        }}>
      </Animated.View>
      <View style={{
          width: 13,
          height: 13,
          backgroundColor: colorNotification,
          borderRadius: 50,
          top: 25,
          left: 25,
          position: "absolute",
        }}/>
    </View>
  );
}
export default NewNotificationAlert;
