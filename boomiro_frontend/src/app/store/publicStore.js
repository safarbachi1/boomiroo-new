import { create } from 'zustand';

export const usePublicStore = create(set => ({
  userInfo: {},
  setUserInfo: newUserInfo =>
    set(state => {
      return { ...state, userInfo: newUserInfo };
    }),

  token: '',
  setAccessToken: token =>
    set(state => {
      return { ...state, accessToken: token };
    }),

  showLogin: false,
  setShowLogin: newData =>
    set(state => {
      return { ...state, showLogin: newData };
    }),

  numData: 0,
  setNumData: num =>
    set(state => {
      return { ...state, numData: num };
    }),

  mapAccommodations: [],
  setMapAccommodations: accommodations =>
    set(state => {
      return { ...state, mapAccommodations: accommodations };
    }),

  showMap: false,
  setShowMap: show =>
    set(state => {
      return { ...state, showMap: show };
    }),

  targetCardId: null,
  setTargetCardId: id =>
    set(state => {
      return { ...state, targetCardId: id };
    }),

  accomDate: [],
  setAccomDate: range =>
    set(state => {
      return { ...state, accomDate: range };
    }),

  dateSelectedFromCalendar: false,
  setDateSelectedFromCalendar: value =>
    set(state => {
      return { ...state, dateSelectedFromCalendar: value };
    }),

  quickReserveAdults: 0,
  setQuickReserveAdults: count =>
    set(state => {
      return { ...state, quickReserveAdults: count };
    }),

  quickReserveBabys: 0,
  setQuickReserveBabys: count =>
    set(state => {
      return { ...state, quickReserveBabys: count };
    }),

  triggerReservation: false,
  setTriggerReservation: trigger =>
    set(state => {
      return { ...state, triggerReservation: trigger };
    }),

  roomId: null,
  setRoomId: id =>
    set(state => {
      return { ...state, roomId: id };
    }),
  selectedTourAccommodationId: null,
  setSelectedTourAccommodationId: id =>
    set(state => {
      return { ...state, selectedTourAccommodationId: id };
    }),

  roomDetails: {},
  setRoomDetails: info =>
    set(state => {
      return { ...state, roomDetails: info };
    }),

  priceData: [],
  setPriceData: price =>
    set(state => {
      return { ...state, priceData: price };
    }),

  cityId: null,
  setCityId: id =>
    set(state => {
      return { ...state, cityId: id };
    }),

  reserveInfo: [],
  setReserveInfo: info =>
    set(state => {
      return { ...state, reserveInfo: info };
    }),

  status: '',
  setStatus: stat =>
    set(state => {
      return { ...state, status: stat };
    }),
  openRulesSidebar: false,
  setOpenRulesSidebar: open =>
    set(state => {
      return { ...state, openRulesSidebar: open };
    }),

  activeRole: 'boombaan',
  setActiveRole: role =>
    set(state => {
      return { ...state, activeRole: role };
    }),
}));
