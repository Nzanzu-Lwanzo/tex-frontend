export interface IDeviceStore {
  _id: "me"; // database id (not generatd by the database, we need it in the code)
  id: string; // device id
  name: string;
  settings: {
    notifications: NotificationPermission;
  };
}
