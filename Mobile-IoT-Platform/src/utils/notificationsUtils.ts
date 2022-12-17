import dateFormat from 'dateformat';

enum Months {
  Jan, Fev, Mar, Abr, Maio, Jun,
  Jul, Ago, Set, Out, Nov, Dez
}

enum NotificationsType {
  error,
  success,
  warning,
  information
}

interface NotificationsTypeSpec {
  notificationIcon: string,
  notificationIconColor: string,
  notificationBoxColor: string,
  notificationBoxBorderColor: string
}


class notificationsUtils{

  static async syncTime(notifications: object[], unixtimeServer: string): Promise<object[]>{
    for (let i = 0; i < notifications.length; i++) {
      notifications[i].createdAtSincSystem = new Date(notifications[i].createdAt).getTime() + (Date.now() - Number(unixtimeServer))
    }

    return notifications;
  }

  static async unread(notifications: object[]): Promise<number>{
    let unread = 0;
    for (let i = 0; i < notifications.length; i++) {
      if(notifications[i].read === false)
        ++unread;
    }

    return unread;
  }

  static getTimeAgo(dateNotification: Date): string {

    const timeAgoUnix = Date.now() - dateNotification.getTime();

    var seconds = timeAgoUnix / 1000;

    // + 1 dia
    var interval = seconds / 86400;
    if (interval > 1) {
      return dateFormat(dateNotification, `dd "${Months[dateNotification.getMonth()]}" yyyy "às" HH:MM`);
    }

    interval = seconds / 3600;
    if (interval > 1) {
      return "há " + Math.floor(interval) + "h";
    }

    interval = seconds / 60;
    if (interval > 1) {
      return "há " + Math.floor(interval) + "min";
    }

    return "há " + Math.floor(seconds) + "s";
  }

  static getNotificationStyleParams(notificationType: number): NotificationsTypeSpec {
    switch (notificationType) {
        case NotificationsType.error:
            return {
              notificationIcon: "x-circle",
              notificationIconColor: "#c8372d",
              notificationBoxColor: "#fff7fa",
              notificationBoxBorderColor: "#faa9a3"
            };
        case NotificationsType.success:
            return {
              notificationIcon: "check-circle",
              notificationIconColor: "#37833b",
              notificationBoxColor: "#f5faf5",
              notificationBoxBorderColor: "#a9d3ab"
            };
        case NotificationsType.warning:
            return {
              notificationIcon: "alert-circle",
              notificationIconColor: "#b88217",
              notificationBoxColor: "#fff6ed",
              notificationBoxBorderColor: "#f5ce84"
            };
        case NotificationsType.information:
          return {
            notificationIcon: "info",
            notificationIconColor: "#2264d1",
            notificationBoxColor: "#f0f5ff",
            notificationBoxBorderColor: "#d8e6ff"
          };
        default:
          return {
            notificationIcon: "help-circle",
            notificationIconColor: "#4a4b57",
            notificationBoxColor: "#eff0fa",
            notificationBoxBorderColor: "#b4b4bb"
          };
    }
  }
}


export default notificationsUtils;
