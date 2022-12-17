import React from 'react';

import { View, ActivityIndicator, Text } from 'react-native';

const Loading = (props) => {
  const title = props.text;

  return(
    <View style={{flex:1, justifyContent:'center', alignItems:'center'}}>
      <ActivityIndicator size="large" color="#000"/>
      { title === undefined ? <Text></Text> : <Text style={{textAlign: 'center', fontSize: 15, lineHeight: 20}}>{title}</Text> }
    </View>
  );
}

export default Loading;
