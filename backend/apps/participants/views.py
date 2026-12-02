from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
import secrets
import string
from .models import ParticipantProfile
from .serializers import ParticipantProfileSerializer, ParticipantProfileUpdateSerializer
from apps.groups.models import AttendanceGroup, GroupMembership
from apps.accounts.models import User
from apps.core.permissions import IsApprovedAttendanceTaker, IsParticipant


def _generate_temp_password(length: int = 10) -> str:
    alphabet = string.ascii_letters + string.digits
    return 'Yeroo@' + ''.join(secrets.choice(alphabet) for _ in range(max(4, length - 6)))


def _create_or_enroll_student(owner, item: dict, group: AttendanceGroup | None):
    email = (item.get('email') or '').strip().lower()
    first_name = (item.get('first_name') or '').strip()
    last_name = (item.get('last_name') or '').strip()
    phone_number = (item.get('phone_number') or '').strip()
    identifier = (item.get('identifier') or '').strip()
    department = (item.get('department') or '').strip()
    gender = (item.get('gender') or 'prefer_not_to_say').strip() or 'prefer_not_to_say'
    raw_password = (item.get('password') or '').strip()

    if not email or not first_name or not last_name:
        raise ValueError('First name, last name, and email are required.')

    if User.objects.filter(email__iexact=email).exists():
        raise ValueError(f'A user with email {email} already exists.')

    temp_password = raw_password or _generate_temp_password()
    user = User.objects.create_user(
        email=email,
        password=temp_password,
        first_name=first_name,
        last_name=last_name,
        phone_number=phone_number,
        role=User.Role.PARTICIPANT,
        account_status=User.AccountStatus.APPROVED,
        must_change_password=True,
    )
    profile, _ = ParticipantProfile.objects.get_or_create(user=user)
    profile.identifier = identifier
    profile.department = department
    profile.gender = gender
    profile.save()

    if group:
        GroupMembership.objects.get_or_create(
            group=group,
            participant=user,
            defaults={'status': 'active', 'joined_via': 'direct'},
        )

    return {
        'profile': ParticipantProfileSerializer(profile).data,
        'email': user.email,
        'full_name': user.full_name,
        'temporary_password': temp_password,
        'group_name': group.name if group else None,
    }

class ParticipantMeProfileView(generics.RetrieveUpdateAPIView):
    """View and update current participant's profile."""
    permission_classes = [IsParticipant]
    serializer_class = ParticipantProfileSerializer

    def get_object(self):
        profile, _ = ParticipantProfile.objects.get_or_create(user=self.request.user)
        return profile

    def update(self, request, *args, **kwargs):
        profile = self.get_object()
        serializer = ParticipantProfileUpdateSerializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({
            'success': True,
            'message': 'Profile updated successfully.',
            'data': ParticipantProfileSerializer(profile).data
        })

class TenantParticipantListView(generics.ListAPIView):
    """List all participants enrolled across the attendance taker's groups."""
    permission_classes = [IsApprovedAttendanceTaker]
    serializer_class = ParticipantProfileSerializer

    def get_queryset(self):
        user = self.request.user
        participant_user_ids = GroupMembership.objects.filter(
            group__owner=user,
            status='active'
        ).values_list('participant_id', flat=True).distinct()

        # Ensure profiles exist
        for uid in participant_user_ids:
            ParticipantProfile.objects.get_or_create(user_id=uid)

        return ParticipantProfile.objects.filter(
            user_id__in=participant_user_ids
        ).select_related('user')


class TakerCreateParticipantView(APIView):
    """Allow an approved attendance taker to create a student/participant account directly."""
    permission_classes = [IsApprovedAttendanceTaker]

    def post(self, request):
        group_id = request.data.get('group_id')
        group = None
        if group_id:
            group = AttendanceGroup.objects.filter(id=group_id, owner=request.user).first()
            if not group:
                return Response(
                    {'success': False, 'message': 'Selected group was not found.'},
                    status=status.HTTP_404_NOT_FOUND,
                )

        try:
            created = _create_or_enroll_student(request.user, request.data, group)
        except ValueError as exc:
            return Response(
                {'success': False, 'message': str(exc)},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response({
            'success': True,
            'message': f'Student account created for {created["full_name"]}.',
            'data': created,
        }, status=status.HTTP_201_CREATED)


class TakerBulkCreateParticipantsView(APIView):
    """Allow an approved attendance taker to bulk-create student accounts."""
    permission_classes = [IsApprovedAttendanceTaker]

    def post(self, request):
        group_id = request.data.get('group_id')
        students = request.data.get('students')
        if not isinstance(students, list) or len(students) == 0:
            return Response(
                {'success': False, 'message': 'Provide a non-empty list of students.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        group = None
        if group_id:
            group = AttendanceGroup.objects.filter(id=group_id, owner=request.user).first()
            if not group:
                return Response(
                    {'success': False, 'message': 'Selected group was not found.'},
                    status=status.HTTP_404_NOT_FOUND,
                )

        created = []
        errors = []
        for idx, item in enumerate(students, start=1):
            try:
                created.append(_create_or_enroll_student(request.user, item, group))
            except ValueError as exc:
                errors.append({'row': idx, 'email': item.get('email', ''), 'error': str(exc)})

        return Response({
            'success': True,
            'message': f'Created {len(created)} student account(s).',
            'data': {'created': created, 'errors': errors},
        }, status=status.HTTP_201_CREATED if created else status.HTTP_400_BAD_REQUEST)

