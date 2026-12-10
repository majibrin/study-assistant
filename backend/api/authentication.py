from django.contrib.auth import get_user_model
from django.contrib.auth.backends import ModelBackend
from django.db.models import Q


User = get_user_model()


class IdentifierBackend(ModelBackend):
    """
    Authenticate users using their username, email,
    or verified international phone number.
    """

    def authenticate(
        self,
        request,
        username=None,
        password=None,
        **kwargs,
    ):
        identifier = (
            username
            or kwargs.get("identifier")
            or kwargs.get(User.USERNAME_FIELD)
        )

        if not isinstance(identifier, str):
            return None

        if password is None:
            return None

        identifier = identifier.strip()

        if not identifier:
            return None

        query = (
            Q(username__iexact=identifier)
            | Q(email__iexact=identifier)
        )

        if identifier.startswith("+"):
            query |= Q(
                phone_number=identifier,
                is_phone_verified=True,
            )

        try:
            user = User.objects.get(query)

        except (
            User.DoesNotExist,
            User.MultipleObjectsReturned,
        ):
            # Perform password hashing even when
            # no unique account is found.
            # This reduces timing-based enumeration.

            User().set_password(password)

            return None

        if (
            user.check_password(password)
            and self.user_can_authenticate(user)
        ):
            return user

        return None
