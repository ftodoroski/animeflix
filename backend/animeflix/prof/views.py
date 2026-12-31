from rest_framework.response import Response
from rest_framework import status
from rest_framework.generics import (
    ListCreateAPIView,
    RetrieveAPIView,
)

from core.models import Profile, User
from .serializers import (
    ListProfileSerializer,
    DetailProfileSerializer,
)

class ListCreateProfileView(ListCreateAPIView):
    queryset = Profile.objects.all()
    serializer_class = ListProfileSerializer

    def post(self, request, *args, **kwargs):
        user = User.objects.get(email=request.user)
        qs = self.get_queryset().filter(user_id=user.id)

        if len(qs) < 3:
            return self.create(request, *args, **kwargs)
        data = {'msg': 'Maximum of 3 profiles reached. Unable to create another profile.'}
        return Response(data=data, status=status.HTTP_400_BAD_REQUEST)

    def list(self, request, *args, **kwargs):
        user = User.objects.get(email=request.user)
        queryset = self.get_queryset().filter(user_id=user.id)

        serializer = self.get_serializer(queryset, many=True)
        return Response(data=serializer.data, status=status.HTTP_200_OK)


class DetailProfileView(RetrieveAPIView):
    serializer_class = DetailProfileSerializer

    def get_queryset(self):
        return Profile.objects.filter(user=self.request.user)


# class UpdateProfileView(UpdateAPIView):
#     queryset = Profile.objects.all()
#     serializer_class = ListProfileSerializer


# class DeleteProfileView(DestroyAPIView):
#     queryset = Profile.objects.all()
