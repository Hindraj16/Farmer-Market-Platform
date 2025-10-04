from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model

class Command(BaseCommand):
    help = 'Creates a superuser with the role set to admin.'

    def handle(self, *args, **options):
        User = get_user_model()
        username = input('Username: ')
        email = input('Email: ')
        password = input('Password: ')

        user = User.objects.create_superuser(
            username=username,
            email=email,
            password=password
        )
        user.role = 'admin'
        user.save()

        self.stdout.write(self.style.SUCCESS(f'Successfully created superuser "{username}" with role "admin".'))