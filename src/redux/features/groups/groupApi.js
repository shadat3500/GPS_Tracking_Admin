import { baseApi } from '../../baseApi/baseApi';

const groupApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getMyGroups: build.query({
      query: () => '/groups/my',
      providesTags: ['Groups'],
    }),
    getGroup: build.query({
      query: (id) => `/groups/${id}`,
      providesTags: (r, e, id) => [{ type: 'Groups', id }],
    }),
    getGroupMembers: build.query({
      query: (id) => `/groups/${id}/members`,
      providesTags: (r, e, id) => [{ type: 'Groups', id }],
    }),
    getMissingMembers: build.query({
      query: (id) => `/groups/${id}/missing-members`,
    }),
    createGroup: build.mutation({
      query: (body) => ({ url: '/groups', method: 'POST', body }),
      invalidatesTags: ['Groups'],
    }),
    updateGroup: build.mutation({
      query: ({ id, ...body }) => ({ url: `/groups/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Groups'],
    }),
    removeMember: build.mutation({
      query: ({ groupId, memberId }) => ({
        url: `/groups/${groupId}/members/${memberId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Groups'],
    }),
    updateMemberStatus: build.mutation({
      query: ({ groupId, memberId, status }) => ({
        url: `/groups/${groupId}/members/${memberId}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Groups'],
    }),
    setMeetingPoint: build.mutation({
      query: ({ groupId, lat, lng, label }) => ({
        url: `/groups/${groupId}/meeting-point`,
        method: 'POST',
        body: { lat, lng, label },
      }),
      invalidatesTags: ['Groups'],
    }),
    getTawafStats: build.query({
      query: (groupId) => `/tawaf/group/${groupId}/stats`,
    }),
    getGroupLocations: build.query({
      query: (groupId) => `/locations/group/${groupId}`,
    }),
  }),
});

export const {
  useGetMyGroupsQuery,
  useGetGroupQuery,
  useGetGroupMembersQuery,
  useGetMissingMembersQuery,
  useCreateGroupMutation,
  useUpdateGroupMutation,
  useRemoveMemberMutation,
  useUpdateMemberStatusMutation,
  useSetMeetingPointMutation,
  useGetTawafStatsQuery,
  useGetGroupLocationsQuery,
} = groupApi;
