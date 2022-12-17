import React from 'react';
import { View, Text } from 'react-native';

interface TabNavigatorProps {
  text: string;
  icon: string;
  isFocused: boolean;
  countNotification?: number;
}

import { Container, Badge, Icon } from './styles';

const TabNavigator = (({ text, icon, isFocused, countNotification }: TabNavigatorProps) => (
  <Container>
    <Icon name={icon} size={20} isFocused={isFocused} />
    <Text style={{color: isFocused ? '#032AAA' : '#708090', fontSize: 12, fontWeight: "bold" }}>{text}</Text>
    {countNotification && !isFocused ? <Badge>{countNotification}</Badge> : null}
  </Container>
));

export default TabNavigator;
