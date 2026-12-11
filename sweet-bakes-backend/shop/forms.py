from django import forms
from django.conf import settings
from django.contrib.auth.forms import AuthenticationForm

from .models import Product


class StaffLoginForm(AuthenticationForm):
    """Normal login form, but only staff members may enter the dashboard."""

    def confirm_login_allowed(self, user):
        super().confirm_login_allowed(user)
        if not user.is_staff:
            raise forms.ValidationError('This account is not allowed to use the dashboard.', code='not_staff')


class ProductForm(forms.ModelForm):
    class Meta:
        model = Product
        fields = ['name', 'category', 'description', 'price', 'mrp', 'image',
                  'tag', 'by_weight', 'rating', 'reviews', 'is_active']
        widgets = {
            'name': forms.TextInput(attrs={'placeholder': 'e.g. Black Forest Cake'}),
            'description': forms.Textarea(attrs={'rows': 4, 'placeholder': 'What makes this treat special?'}),
            'price': forms.NumberInput(attrs={'min': 1, 'placeholder': '₹'}),
            'mrp': forms.NumberInput(attrs={'min': 1, 'placeholder': '₹'}),
            'rating': forms.NumberInput(attrs={'min': 0, 'max': 5, 'step': 0.1}),
            'reviews': forms.NumberInput(attrs={'min': 0}),
            'image': forms.ClearableFileInput(attrs={'accept': 'image/*'}),
        }

    def clean_image(self):
        image = self.cleaned_data.get('image')
        if image and hasattr(image, 'size') and image.size > settings.MAX_IMAGE_MB * 1024 * 1024:
            raise forms.ValidationError(f'Image must be smaller than {settings.MAX_IMAGE_MB} MB.')
        return image
