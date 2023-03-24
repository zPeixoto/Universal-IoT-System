import React, { useContext } from 'react';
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

import { socketCon, socket } from '../../utils/webSocketConnection';
import { Context as UserContext } from '../../context/UserContext';

export interface Notification {
  id: string;
  name: string;
  avatar_url: string;
}

const Notifications = () => {
  const { state } = useContext(NotificationContext);
  const { state: stateUser } = useContext(UserContext);

  socketCon(stateUser.user_id);

  const onViewableItemsChangedRef = React.useRef(({ viewableItems, changed }) => {
    for (const key of viewableItems) {
      if(key["item"]["read"] === false){
        socket.emit("update/read_field", key["item"]["id"]);
        key["item"]["read"] = true
        --state.notificationsUnread;
      }
    }
  });

  const viewConfigRef = React.useRef({
    waitForInteraction: false,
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
          viewabilityConfig={viewConfigRef.current} onViewableItemsChanged={onViewableItemsChangedRef.current} ref={ref => { this.list = ref; }}
          onLayout={() => {
            if (this.list != null) {
              //Need this for initial widget lazy render
              this.list.recordInteraction();
            }
          }}
          keyExtractor={notification => notification.id} renderItem={({ item: notification }) => {

          let notificationStyle = notiticationsUtils.getNotificationStyleParams(notification.notificationType);

          return(
            <NotificationContainer borderColor={notificationStyle.notificationBoxBorderColor} backgroundColor={notificationStyle.notificationBoxColor}>
              { notification.read == false ? <Component colorNotification={notificationStyle.notificationIconColor}/> : null }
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


