from django.shortcuts import render

# Create your views here.
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from .models import Warranty
from .serializers import WarrantySerializer
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

class WarrantyCreateView(APIView):
    '''
    Only authenticated users can access this view. If a user is not logged in 
    (or doesn't provide a valid token), they will get a 401 Unauthorized error.
    '''
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [JSONParser, FormParser, MultiPartParser] # for file upload

    def post(self, request):
        # print("DEBUG: User:", request.user)
        # print("DEBUG: Data received:", request.data)
        data = request.data.copy()
        data['user'] = request.user.id # ✅ Add the user ID to the data
        serializer = WarrantySerializer(data=data)
        if serializer.is_valid():
            serializer.save(user=request.user) # ✅ Save the warranty with the authenticated user
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        # 🔴 Add this to see what's wrong
        # print("DEBUG: Serializer Errors:", serializer.errors)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
# For dashboard page to list all the warranties
class WarrantyListView(APIView):
    """
    Lists all warranties for the authenticated user.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        print("DEBUG: Logged-in user =", request.user)
        warranties = Warranty.objects.filter(user=request.user).order_by('-purchase_date')
        print("DEBUG: Warranties =", warranties)
        serializer = WarrantySerializer(warranties, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


# Delete warranty
class WarrantyDeleteView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, pk):
        try:
            warranty = Warranty.objects.get(pk=pk, user=request.user)
        except Warranty.DoesNotExist:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)

        warranty.delete()
        return Response({'message': 'Deleted successfully'}, status=status.HTTP_204_NO_CONTENT)

from rest_framework.generics import RetrieveUpdateAPIView

class WarrantyDetailView(RetrieveUpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = WarrantySerializer
    
    # Internally; warranty = Warranty.objects.filter(user=request.user).get(pk=5)
    def get_queryset(self):
        print("The detail is ", self.request.data) # ✅ This is the data that is being sent to the server => Updation data
        return Warranty.objects.filter(user=self.request.user)

# For upload invoice page
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q

# To upload the invoices
class UploadInvoiceView(APIView):
    permission_classes = [IsAuthenticated]
    # FormParser: regular data; MultiPartParser: file types
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request, pk):
        try:
            warranty = Warranty.objects.get(id=pk, user=request.user)
        except Warranty.DoesNotExist:
            return Response({"error": "Warranty not found."}, status=404)

        file = request.FILES.get('invoice')
        if file:
            warranty.invoice = file
            warranty.save()
            return Response({"success": "Invoice uploaded successfully."})
        return Response({"error": "No file provided."}, status=400)

# To generate pdf
from django.template.loader import get_template
from xhtml2pdf import pisa
from io import BytesIO
from django.http import HttpResponse
from datetime import date
import qrcode
from django.core.files.base import ContentFile
import base64
from django.core.mail import EmailMessage

class GeneratePDFView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            warranty = Warranty.objects.get(id=pk, user=request.user)
        except Warranty.DoesNotExist:
            return Response({"error": "Warranty not found."}, status=404)


        qr_data = f"""
        Warranty ID: {warranty.id}
        Product: {warranty.product_name}
        Serial: {warranty.serial_number}
        User: {request.user.username}
        Expiry: {warranty.expiry_date}
        """
        # full_link = request.build_absolute_uri(f'/warranty/view/{warranty.id}/') To get back to the browser
        qr_img = qrcode.make(qr_data)
        buffer = BytesIO()
        qr_img.save(buffer, format="PNG")
        qr_base64 = base64.b64encode(buffer.getvalue()).decode()
        
        template = get_template('invoice_template.html')
        html = template.render({
            'warranty': warranty,
            'user': request.user,
            'today': date.today(),
            'qr_code': qr_base64,
        })
        '''
        converts HTML string to bytes
        wraps that byte string like a file
        creates a PDF and writes it to result
        '''
        result = BytesIO()
        pdf = pisa.pisaDocument(BytesIO(html.encode("UTF-8")), result)

        if pdf.err:
            return HttpResponse("Error generating PDF", status=500)

        response = HttpResponse(result.getvalue(), content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename=invoice_{pk}.pdf'
        return response


# For statistics
from django.utils.timezone import now
from django.db.models import Count
from collections import defaultdict # Automatically initializes values as 0 for new keys
from datetime import timedelta

class WarrantyStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        warranties = Warranty.objects.filter(user=user)

        total = warranties.count()
        uploaded = warranties.exclude(invoice__isnull=True).exclude(invoice='').count()
        missing = total - uploaded
        active = warranties.filter(expiry_date__gte=now().date()).count()
        expired = warranties.filter(expiry_date__lt=now().date()).count()

        # Brand distribution
        brand_counts = warranties.values('brand').annotate(count=Count('id')) # Group by brand and use count attribute
        brand_distribution = {item['brand']: item['count'] for item in brand_counts} # {"Samsung": 5, "Apple": 3}

        # Monthly distribution (by purchase date)
        monthly_distribution = defaultdict(int) # if key does not exist automatically initializes as 0
        for w in warranties:
            if w.purchase_date:
                key = w.purchase_date.strftime('%Y')  # e.g., '2025'
                monthly_distribution[key] += 1 # dictionary where keys are months e.g., '2025'

                # 🔥 New: Expiring in next 2 months
        two_months_later = now().date() + timedelta(days=60)
        expiring_soon = warranties.filter(
            expiry_date__gte=now().date(),
            expiry_date__lte=two_months_later
        ).count()

        return Response({
            "total": total,
            "uploaded": uploaded,
            "missing": missing,
            "active": active,
            "expired": expired,
            "brand_distribution": brand_distribution,
            "monthly_distribution": dict(monthly_distribution),
            "expiring_soon": expiring_soon
        })



























# # views.py
# import easyocr
# import re
# from datetime import datetime

# from rest_framework.views import APIView
# from rest_framework.response import Response
# from rest_framework.parsers import MultiPartParser
# from rest_framework.permissions import IsAuthenticated
# from rest_framework import status


# class WarrantyOCRView(APIView):
#     permission_classes = [IsAuthenticated]
#     parser_classes = [MultiPartParser]

#     def post(self, request):
#         invoice = request.FILES.get('file')

#         if not invoice:
#             return Response({"error": "No file provided."}, status=status.HTTP_400_BAD_REQUEST)

#         # Save temporary file
#         with open('temp_invoice.jpg', 'wb+') as f:
#             for chunk in invoice.chunks():
#                 f.write(chunk)

#         try:
#             reader = easyocr.Reader(['en'])
#             result = reader.readtext('temp_invoice.jpg', detail=0)
#             text = "\n".join(result)
#             extracted = self.extract_fields(text)
#             return Response(extracted, status=status.HTTP_200_OK)
#         except Exception as e:
#             return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

#     def extract_fields(self, text):
#         text = text.lower()
#         data = {}

#         # ✅ Brand: dynamic pattern detection
#         brand_match = re.search(r'([A-Z][a-zA-Z& ]{2,})\s+(invoice|product|model)', text, re.IGNORECASE)
#         if brand_match:
#             data['brand'] = brand_match.group(1).strip()

#         # 📅 Purchase Date
#         date_match = re.search(r'(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})', text)
#         if date_match:
#             try:
#                 dt = datetime.strptime(date_match.group(1), "%d/%m/%Y")
#                 data['purchase_date'] = dt.date()
#             except:
#                 data['purchase_date'] = date_match.group(1)

#         # 🔢 Serial Number
#         sn_match = re.search(r'(serial number|s/n|sn)[\s:]*([a-zA-Z0-9\-]+)', text)
#         if sn_match:
#             data['serial_number'] = sn_match.group(2)

#         # 📦 Product Name
#         product_match = re.search(r'(product|model)[\s:]*([a-zA-Z0-9\s\-]+)', text)
#         if product_match:
#             data['product_name'] = product_match.group(2).strip()

#         # 💰 Price
#         price_match = re.search(r'(rs\.?|₹)\s?([\d,]+)', text)
#         if price_match:
#             data['price'] = price_match.group(2).replace(',', '')

#         # ⏳ Expiry Date = 1 year from purchase
#         if 'purchase_date' in data:
#             try:
#                 pd = datetime.strptime(str(data['purchase_date']), "%Y-%m-%d")
#                 data['expiry_date'] = (pd.replace(year=pd.year + 1)).date()
#             except:
#                 pass

#         data['notes'] = "Auto-filled using AI OCR"
#         return data

