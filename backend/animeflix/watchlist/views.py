from rest_framework.generics import ListAPIView, CreateAPIView, DestroyAPIView
from rest_framework.response import Response
from rest_framework import status

from core.models import Watchlist, Profile, Program
from prof.serializers import ProfileWatchlistSerializer

MAX_WATCHLIST_ITEMS = 20


class ProfileWatchlistView(ListAPIView, CreateAPIView, DestroyAPIView):
    serializer_class = ProfileWatchlistSerializer

    def get_queryset(self):
        return Watchlist.objects.filter(profile__user=self.request.user)

    def get(self, request, *args, **kwargs):
        query_param = request.query_params.get('profile_id', None)

        if query_param is not None:
            queryset = self.get_queryset().filter(profile_id=query_param).order_by('id')
            serializer = self.get_serializer(queryset, many=True)
            return Response(data=serializer.data, status=status.HTTP_200_OK)

        data = {'msg': 'No profile_id parameter added'}
        return Response(data=data, status=status.HTTP_400_BAD_REQUEST)

    def create(self, request, *args, **kwargs):
        profile_id = request.data.get('profile_id')
        program_id = request.data.get('program_id')

        try:
            profile = Profile.objects.get(id=profile_id, user=request.user)
            program = Program.objects.get(id=program_id)
        except (Profile.DoesNotExist, Program.DoesNotExist):
            return Response(data={'error': 'Invalid profile or program'}, status=status.HTTP_404_NOT_FOUND)

        existing_qs = Watchlist.objects.filter(profile=profile)

        if existing_qs.count() >= MAX_WATCHLIST_ITEMS:
            return Response(data={'error': 'Watchlist limit reached'}, status=status.HTTP_400_BAD_REQUEST)

        if existing_qs.filter(program=program).exists():
            return Response(data={'error': 'Already in watchlist'}, status=status.HTTP_400_BAD_REQUEST)

        watchlist = Watchlist.objects.create(profile=profile, program=program)
        serializer = self.get_serializer(watchlist)

        return Response(data=serializer.data, status=status.HTTP_201_CREATED)
