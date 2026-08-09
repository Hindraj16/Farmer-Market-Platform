"""
URL configuration for Farmer Market project.
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse

def home(request):
    return JsonResponse({
        "message": "Farmer Market API",
        "status": "running",
        "version": "v1"
    })

urlpatterns = [
    # API status
    path("", home, name="home"),
    # Django Admin
    path("admin/", admin.site.urls),
    # REST API
    path("api/v1/", include("api.urls")),
]
# Serve media files during development
if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT
    )