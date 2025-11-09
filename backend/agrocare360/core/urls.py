from django.urls import path
from . import views

urlpatterns = [
    path('sample/', views.sample_data, name='sample'),
    path('get-weather/', views.get_weather),
    path('get-soil/', views.get_soil),
    path('get-apmc-rates/', views.get_apmc_rates),
    path('get-trainings/', views.get_trainings),
    path('forecast/', views.get_forecast, name='get_forecast'),
    # Auth
    path('auth/register/', views.register_user, name='register_user'),
    path('auth/login/', views.login_user, name='login_user'),
    path('auth/logout/', views.logout_user, name='logout_user'),
]