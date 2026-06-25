import { baseApi } from '../../baseApi/baseApi';

const deviceApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getAllDevices: build.query({
      query: () => '/devices',
      providesTags: ['Devices'],
    }),
    getGroupDevices: build.query({
      query: (groupId) => `/devices/group/${groupId}`,
      providesTags: ['Devices'],
    }),
    sendDeviceCommand: build.mutation({
      query: ({ deviceId, command, data = '' }) => ({
        url: `/devices/${deviceId}/command`,
        method: 'POST',
        body: { command, data },
      }),
    }),
    assignDevice: build.mutation({
      query: ({ deviceId, userId, groupId }) => ({
        url: `/devices/${deviceId}/assign`,
        method: 'PATCH',
        body: { userId, groupId },
      }),
      invalidatesTags: ['Devices'],
    }),
    deleteDevice: build.mutation({
      query: (deviceId) => ({
        url: `/devices/${deviceId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Devices'],
    }),
    registerDevice: build.mutation({
      query: (body) => ({ url: '/devices', method: 'POST', body }),
      invalidatesTags: ['Devices'],
    }),
  }),
});

export const {
  useGetAllDevicesQuery,
  useGetGroupDevicesQuery,
  useSendDeviceCommandMutation,
  useAssignDeviceMutation,
  useDeleteDeviceMutation,
  useRegisterDeviceMutation,
} = deviceApi;
