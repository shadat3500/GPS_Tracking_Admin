import { baseApi } from '../../baseApi/baseApi';

const announcementApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getGroupAnnouncements: build.query({
      query: (groupId) => `/announcements/group/${groupId}`,
      providesTags: ['Announcements'],
    }),
    createAnnouncement: build.mutation({
      query: (body) => ({ url: '/announcements', method: 'POST', body }),
      invalidatesTags: ['Announcements'],
    }),
    deleteAnnouncement: build.mutation({
      query: (id) => ({ url: `/announcements/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Announcements'],
    }),
  }),
});

export const {
  useGetGroupAnnouncementsQuery,
  useCreateAnnouncementMutation,
  useDeleteAnnouncementMutation,
} = announcementApi;
