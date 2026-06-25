import { baseApi } from '../../baseApi/baseApi';

const alarmApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getActiveAlarms: build.query({
      query: (groupId) => `/alarms/group/${groupId}/active`,
      providesTags: ['Alarms'],
    }),
    getAlarmHistory: build.query({
      query: (groupId) => `/alarms/group/${groupId}/history`,
      providesTags: ['Alarms'],
    }),
    resolveAlarm: build.mutation({
      query: (alarmId) => ({
        url: `/alarms/${alarmId}/resolve`,
        method: 'PATCH',
        body: {},
      }),
      invalidatesTags: ['Alarms'],
    }),
    dismissAlarm: build.mutation({
      query: (alarmId) => ({
        url: `/alarms/${alarmId}/dismiss`,
        method: 'PATCH',
        body: {},
      }),
      invalidatesTags: ['Alarms'],
    }),
  }),
});

export const {
  useGetActiveAlarmsQuery,
  useGetAlarmHistoryQuery,
  useResolveAlarmMutation,
  useDismissAlarmMutation,
} = alarmApi;
