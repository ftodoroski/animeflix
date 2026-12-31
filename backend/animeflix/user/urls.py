from django.urls import path

from user import views

app_name = 'user'

urlpatterns = [
    path('login/', views.LoginUserView.as_view(), name='login'),
    path('logout/', views.LogoutUserView.as_view(), name='logout'),
    path('auth/status/', views.CurrentUserView.as_view(), name='auth_status'),
]
