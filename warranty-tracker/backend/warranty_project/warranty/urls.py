from django.urls import path
from .views import (
    WarrantyCreateView,
    WarrantyListView,
    WarrantyDeleteView,
    WarrantyDetailView,
    UploadInvoiceView,
    GeneratePDFView,
    WarrantyStatsView,
)


urlpatterns = [
    path('add-warranty/', WarrantyCreateView.as_view(), name='warranty-create'),
    path('list/', WarrantyListView.as_view(), name='warranty-list'),
    path('delete/<int:pk>/', WarrantyDeleteView.as_view(), name='warranty-delete'),
    path('detail/<int:pk>/', WarrantyDetailView.as_view(), name='warranty-detail'),
    path('edit/<int:pk>/', WarrantyDetailView.as_view(), name='warranty-edit'),
    path('upload-invoice/<int:pk>/', UploadInvoiceView.as_view(), name='upload-invoice'),
    path('generate-pdf/<int:pk>/', GeneratePDFView.as_view(), name='generate-pdf'),
    path('stats/', WarrantyStatsView.as_view(), name='warranty-stats'),
]