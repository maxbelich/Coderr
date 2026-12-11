from django.db import models
from django.contrib.auth.models import AbstractUser


USER_TYPE_CHOICES = [('customer', 'Customer'), ('business', 'Business')]


class CustomUser(AbstractUser):
    class Meta:
        verbose_name = 'User'
        verbose_name_plural = 'Users'

    email = models.EmailField(unique=True)
    type = models.CharField(max_length=20,
                            choices=USER_TYPE_CHOICES,
                            default='customer')
    file = models.FileField(upload_to='profiles/',
                            blank=True, null=True)
    location = models.CharField(max_length=100,
                                blank=True, default='')
    tel = models.CharField(max_length=50,
                           blank=True, default='')
    description = models.TextField(blank=True, default='')
    working_hours = models.CharField(max_length=255,
                                     blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'{self.username} ({self.type})'