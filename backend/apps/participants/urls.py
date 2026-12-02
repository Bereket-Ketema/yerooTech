from django.urls import re_path
from . import views

urlpatterns = [
    re_path(r'^me/?$', views.ParticipantMeProfileView.as_view(), name='participant-me-profile'),
    re_path(r'^taker-list/?$', views.TenantParticipantListView.as_view(), name='taker-participant-list'),
    re_path(r'^taker-create/?$', views.TakerCreateParticipantView.as_view(), name='taker-create-participant'),
    re_path(r'^taker-bulk-create/?$', views.TakerBulkCreateParticipantsView.as_view(), name='taker-bulk-create-participants'),
]
