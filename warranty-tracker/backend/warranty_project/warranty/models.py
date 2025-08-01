from django.db import models
from django.contrib.auth.models import User

class Warranty(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    product_name = models.CharField(max_length=100)
    brand = models.CharField(max_length=100, blank=True)
    purchase_date = models.DateField()
    expiry_date = models.DateField()
    serial_number = models.CharField(max_length=100, blank=True)
    notes = models.TextField(blank=True)
    invoice = models.FileField(upload_to='invoices/', blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)
    

    def __str__(self):
        return self.product_name
