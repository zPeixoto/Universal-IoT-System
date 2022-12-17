import React, { useContext, useRef, useState } from 'react';
import notiticationsUtils from '../../utils/notificationsUtils';
import Component from '../../components/NewNotificationAlert';

import { Context as NotificationContext } from '../../context/NotificationContext';

import {
  Container,
  Header,
  NotificationList,
  NotificationListTitle,
  NotificationContainer,
  Content,
  Icon,
  Title,
  InfoContainer,
  HeaderContainer,
  TimeValue
} from './styles';

import { FlatList } from 'react-native';

export interface Notification {
  id: string;
  name: string;
  avatar_url: string;
}

const Notifications = ({ navigation } : { navigation: any }) => {

  const { state } = useContext(NotificationContext);
  const listRef = useRef<FlatList>(null);

  const onViewableItemsChanged = ({ viewableItems, changed }) => {
    console.log(viewableItems);
    //console.log(changed);
  }

  const onViewableItemsChangedRef = React.useRef(({ viewableItems, changed })=> {
    console.log(viewableItems)
    // Use viewable items in state or as intended
  })

  const viewConfigRef = React.useRef({
    waitForInteraction: true,
    minimumViewTime: 500,
    itemVisiblePercentThreshold: 75
  })

  return(
    <>
      <Container>
        <Header>
          <NotificationListTitle>Notificações</NotificationListTitle>
        </Header>
        <NotificationList
          data={state.notifications.sort((a: object, b: object) => b.createdAtSincSystem - a.createdAtSincSystem )}
          viewabilityConfig={viewConfigRef.current} onViewableItemsChanged={onViewableItemsChangedRef.current}
          ref={listRef}
          onLayout={() => { listRef != null ? listRef.current?.recordInteraction() : null }}
          keyExtractor={notification => notification.id} renderItem={({ item: notification }) => {

          let notificationStyle = notiticationsUtils.getNotificationStyleParams(notification.notificationType);

          return(

            <NotificationContainer borderColor={notificationStyle.notificationBoxBorderColor} backgroundColor={notificationStyle.notificationBoxColor}>
              <Component colorNotification={notificationStyle.notificationIconColor}/>
              <Icon name={notificationStyle.notificationIcon} color={notificationStyle.notificationIconColor}/>
              <InfoContainer>
                <HeaderContainer>
                  <Title setColor={notificationStyle.notificationIconColor}>{notification.titleContent}</Title>
                  <TimeValue>{notiticationsUtils.getTimeAgo(new Date(notification.createdAtSincSystem))}</TimeValue>
                </HeaderContainer>
                <Content>{notification.content}</Content>
              </InfoContainer>
            </NotificationContainer>

          )}}
        />
      </Container>
    </>
  )
};

export default Notifications;


