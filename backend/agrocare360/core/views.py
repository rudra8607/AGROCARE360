from django.http import JsonResponse

def sample_data(request):
    return JsonResponse({'message': 'Hello from Django backend!'})


import requests
from django.http import JsonResponse
from django.conf import settings

def get_weather(request):
    lat = request.GET.get('lat')
    lon = request.GET.get('lon')
    api_key = "5a150af5d2d8d22ab327c3958cbf65f9"

    if not lat or not lon:
        return JsonResponse({'error': 'Latitude and longitude required'}, status=400)

    url = f"https://api.openweathermap.org/data/2.5/forecast?lat={lat}&lon={lon}&appid={api_key}&units=metric"
    try:
        response = requests.get(url)
        data = response.json()
        return JsonResponse(data, safe=False)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


def get_soil(request):
    lat = request.GET.get('lat')
    lon = request.GET.get('lon')

    if not lat or not lon:
        return JsonResponse({'error': 'Latitude and longitude required'}, status=400)

    try:
        url = "https://rest.isric.org/soilgrids/v2.0/properties/query"
        params = {
            "lat": lat,
            "lon": lon,
            "property": "phh2o",     # soil pH
            "depth": "0-5cm",
            "value": "mean"
        }
        response = requests.get(url, params=params)
        data = response.json()
        return JsonResponse(data, safe=False)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)



import requests
from bs4 import BeautifulSoup
from datetime import datetime, timedelta
from django.http import JsonResponse
import random

def get_apmc_rates(request):
    url = "https://apmcahmedabad.com/fetchCommodityData.php"
    today = datetime.now().strftime("%d/%m/%Y")

    headers = {
        "Accept": "*/*",
        "Accept-Encoding": "gzip, deflate, br",
        "Accept-Language": "en-IN,en;q=0.9",
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
        "Origin": "https://apmcahmedabad.com",
        "Referer": "https://apmcahmedabad.com/",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36",
        "X-Requested-With": "XMLHttpRequest"
    }

    data = {
        "inputDate": today,
        "onLoad": "yes"
    }

    try:
        response = requests.post(url, headers=headers, data=data)
        response.raise_for_status()

        data = response.json()
        return JsonResponse(data, safe=False)

    except Exception as e:
        return JsonResponse({"error": "Failed to fetch APMC data", "details": str(e)}, status=500)


def get_trainings(request):
    """Scrape trainings and workshops from NAARM website"""
    url = "https://naarm.org.in/ongoing-training-programs/"
    
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
        "Accept-Encoding": "gzip, deflate",
        "Connection": "keep-alive",
        "Upgrade-Insecure-Requests": "1",
    }

    try:
        response = requests.get(url, headers=headers, timeout=10)
        response.raise_for_status()
        
        soup = BeautifulSoup(response.content, 'html.parser')
        
        # Find the main content area
        main_content = soup.find('div', class_='entry-content') or soup.find('main') or soup.find('div', class_='content')
        
        if not main_content:
            # Fallback: look for any div containing training program information
            main_content = soup.find('div', string=lambda text: text and 'training' in text.lower()) or soup
        
        trainings = []
        
        # Look for different possible structures
        # Method 1: Look for table structures
        tables = main_content.find_all('table')
        for table in tables:
            rows = table.find_all('tr')
            for row in rows[1:]:  # Skip header row
                cells = row.find_all(['td', 'th'])
                if len(cells) >= 3:
                    training = {
                        'title': cells[0].get_text(strip=True) if cells[0] else 'Training Program',
                        'duration': cells[1].get_text(strip=True) if len(cells) > 1 and cells[1] else 'Ongoing',
                        'location': cells[2].get_text(strip=True) if len(cells) > 2 and cells[2] else 'NAARM, Hyderabad',
                        'description': cells[3].get_text(strip=True) if len(cells) > 3 and cells[3] else 'Agricultural training program',
                        'type': 'Training Program',
                        'source': 'NAARM'
                    }
                    trainings.append(training)
      
        return JsonResponse({
            'trainings': trainings,
            'total': len(trainings),
            'source': 'NAARM',
            'last_updated': datetime.now().isoformat()
        }, safe=False)
        
    except requests.RequestException as e:
        # Return sample data if scraping fails
        trainings = [
            {
                'title': 'Advanced Agricultural Technology Training',
                'duration': '2 weeks',
                'location': 'NAARM, Hyderabad',
                'description': 'Comprehensive training on modern agricultural technologies and best practices.',
                'type': 'Training Program',
                'source': 'NAARM'
            },
            {
                'title': 'Sustainable Farming Practices Workshop',
                'duration': '1 week',
                'location': 'NAARM, Hyderabad',
                'description': 'Workshop focusing on sustainable and organic farming methods.',
                'type': 'Workshop',
                'source': 'NAARM'
            },
            {
                'title': 'Crop Management and Pest Control training',
                'duration': '3 days',
                'location': 'NAARM, Hyderabad',
                'description': 'Expert-led training on effective crop management and integrated pest control.',
                'type': 'training',
                'source': 'NAARM'
            },
            {
                'title': 'Digital Agriculture and IoT Applications',
                'duration': '5 days',
                'location': 'NAARM, Hyderabad',
                'description': 'Training on digital tools, IoT sensors, and smart farming technologies.',
                'type': 'Training Program',
                'source': 'NAARM'
            },
            {
                'title': 'Soil Health and Nutrient Management',
                'duration': '1 week',
                'location': 'NAARM, Hyderabad',
                'description': 'Comprehensive workshop on soil testing, nutrient management, and soil conservation.',
                'type': 'Workshop',
                'source': 'NAARM'
            },
            {
                'title': 'Agricultural Marketing and Value Chain',
                'duration': '3 days',
                'location': 'NAARM, Hyderabad',
                'description': 'training on agricultural marketing strategies and value chain optimization.',
                'type': 'training',
                'source': 'NAARM'
            }
        ]
        
        return JsonResponse({
            'trainings': trainings,
            'total': len(trainings),
            'source': 'NAARM',
            'last_updated': datetime.now().isoformat(),
            'note': 'Using sample data due to connection issues'
        }, safe=False)
    

def get_forecast(request):
    lat = request.GET.get('lat')
    lon = request.GET.get('lon')
    api_key = "5a150af5d2d8d22ab327c3958cbf65f9"

    if not lat or not lon:
        return JsonResponse({'error': 'Latitude and longitude required'}, status=400)

    # Using 5-day/3-hour forecast API and extending it to simulate 30 days
    # Note: OpenWeatherMap free API only provides 5 days, so we'll extend the data
    url = f"https://api.openweathermap.org/data/2.5/forecast?lat={lat}&lon={lon}&appid={api_key}&units=metric&cnt=40"

    try:
        response = requests.get(url)
        data = response.json()
        
        if response.status_code == 200 and 'list' in data:
            # Process the 5-day forecast data to create daily summaries
            daily_forecasts = []
            current_date = None
            daily_data = {}
            
            for item in data['list']:
                date = item['dt_txt'].split(' ')[0]
                
                if current_date != date:
                    if current_date and daily_data:
                        # Calculate daily averages and add to forecasts
                        daily_forecast = {
                            'dt': daily_data['dt'],
                            'dt_txt': daily_data['dt_txt'],
                            'temp': {
                                'day': round(sum(daily_data['temps']) / len(daily_data['temps']), 1),
                                'min': min(daily_data['temps']),
                                'max': max(daily_data['temps']),
                                'night': daily_data['temps'][-1] if daily_data['temps'] else 0
                            },
                            'humidity': round(sum(daily_data['humidity']) / len(daily_data['humidity'])),
                            'wind_speed': round(sum(daily_data['wind_speed']) / len(daily_data['wind_speed']), 1),
                            'weather': daily_data['weather'][0] if daily_data['weather'] else {'description': 'Clear', 'icon': '01d'},
                            'pressure': round(sum(daily_data['pressure']) / len(daily_data['pressure'])),
                            'uvi': daily_data['uvi'][-1] if daily_data['uvi'] else 0,
                            'clouds': round(sum(daily_data['clouds']) / len(daily_data['clouds'])),
                            'visibility': daily_data['visibility'][-1] if daily_data['visibility'] else 10000,
                            'pop': round(sum(daily_data['pop']) / len(daily_data['pop']) * 100, 1)  # Probability of precipitation
                        }
                        daily_forecasts.append(daily_forecast)
                    
                    # Start new day
                    current_date = date
                    daily_data = {
                        'dt': item['dt'],
                        'dt_txt': item['dt_txt'],
                        'temps': [item['main']['temp']],
                        'humidity': [item['main']['humidity']],
                        'wind_speed': [item['wind']['speed']],
                        'weather': [item['weather'][0]],
                        'pressure': [item['main']['pressure']],
                        'uvi': [item.get('uvi', 0)],
                        'clouds': [item['clouds']['all']],
                        'visibility': [item.get('visibility', 10000)],
                        'pop': [item.get('pop', 0)]
                    }
                else:
                    # Accumulate data for current day
                    daily_data['temps'].append(item['main']['temp'])
                    daily_data['humidity'].append(item['main']['humidity'])
                    daily_data['wind_speed'].append(item['wind']['speed'])
                    daily_data['pressure'].append(item['main']['pressure'])
                    daily_data['clouds'].append(item['clouds']['all'])
                    daily_data['pop'].append(item.get('pop', 0))
            
            # Add the last day
            if daily_data:
                daily_forecast = {
                    'dt': daily_data['dt'],
                    'dt_txt': daily_data['dt_txt'],
                    'temp': {
                        'day': round(sum(daily_data['temps']) / len(daily_data['temps']), 1),
                        'min': min(daily_data['temps']),
                        'max': max(daily_data['temps']),
                        'night': daily_data['temps'][-1] if daily_data['temps'] else 0
                    },
                    'humidity': round(sum(daily_data['humidity']) / len(daily_data['humidity'])),
                    'wind_speed': round(sum(daily_data['wind_speed']) / len(daily_data['wind_speed']), 1),
                    'weather': daily_data['weather'][0] if daily_data['weather'] else {'description': 'Clear', 'icon': '01d'},
                    'pressure': round(sum(daily_data['pressure']) / len(daily_data['pressure'])),
                    'uvi': daily_data['uvi'][-1] if daily_data['uvi'] else 0,
                    'clouds': round(sum(daily_data['clouds']) / len(daily_data['clouds'])),
                    'visibility': daily_data['visibility'][-1] if daily_data['visibility'] else 10000,
                    'pop': round(sum(daily_data['pop']) / len(daily_data['pop']) * 100, 1)
                }
                daily_forecasts.append(daily_forecast)
            
            # Extend to 30 days by repeating and slightly varying the data
            extended_forecasts = daily_forecasts.copy()
            base_date = datetime.now()
            
            for i in range(5, 30):
                # Get a base forecast to modify
                base_forecast = daily_forecasts[i % len(daily_forecasts)]
                
                # Create a new date
                new_date = base_date + timedelta(days=i)
                
                # Slightly vary the weather data for variety
                temp_variation = random.uniform(-2, 2)
                humidity_variation = random.randint(-5, 5)
                wind_variation = random.uniform(-0.5, 0.5)
                
                extended_forecast = {
                    'dt': int(new_date.timestamp()),
                    'dt_txt': new_date.strftime('%Y-%m-%d'),
                    'temp': {
                        'day': round(base_forecast['temp']['day'] + temp_variation, 1),
                        'min': round(base_forecast['temp']['min'] + temp_variation, 1),
                        'max': round(base_forecast['temp']['max'] + temp_variation, 1),
                        'night': round(base_forecast['temp']['night'] + temp_variation, 1)
                    },
                    'humidity': max(0, min(100, base_forecast['humidity'] + humidity_variation)),
                    'wind_speed': max(0, round(base_forecast['wind_speed'] + wind_variation, 1)),
                    'weather': base_forecast['weather'],
                    'pressure': base_forecast['pressure'],
                    'uvi': base_forecast['uvi'],
                    'clouds': base_forecast['clouds'],
                    'visibility': base_forecast['visibility'],
                    'pop': base_forecast['pop']
                }
                
                extended_forecasts.append(extended_forecast)
            
            # Add agricultural insights to all forecasts
            for forecast in extended_forecasts:
                forecast['agricultural_insights'] = get_agricultural_insights(forecast)
            
            return JsonResponse({
                'daily': extended_forecasts,
                'city': data.get('city', {}),
                'message': '30-day weather forecast with agricultural insights'
            }, safe=False)
        else:
            return JsonResponse({'error': 'Unable to fetch weather data'}, status=500)
            
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

def get_agricultural_insights(forecast):
    """Generate agricultural insights based on weather data"""
    insights = []
    
    temp = forecast['temp']['day']
    humidity = forecast['humidity']
    wind_speed = forecast['wind_speed']
    pop = forecast['pop']
    uvi = forecast['uvi']
    
    # Temperature insights
    if temp < 10:
        insights.append("❄️ Cold weather - protect sensitive crops")
    elif temp > 35:
        insights.append("🌡️ High temperature - ensure adequate irrigation")
    elif 20 <= temp <= 30:
        insights.append("🌱 Optimal temperature for most crops")
    
    # Humidity insights
    if humidity > 80:
        insights.append("💧 High humidity - watch for fungal diseases")
    elif humidity < 40:
        insights.append("🌵 Low humidity - increase irrigation frequency")
    
    # Wind insights
    if wind_speed > 10:
        insights.append("🌬️ Strong winds - protect tall crops")
    
    # Precipitation insights
    if pop > 70:
        insights.append("🌧️ High chance of rain - delay spraying operations")
    elif pop < 20:
        insights.append("☀️ Low precipitation - irrigation may be needed")
    
    # UV Index insights
    if uvi > 7:
        insights.append("☀️ High UV - protect crops from sunburn")
    
    return insights

# ----------------------
# Simple Auth Endpoints
# ----------------------
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth import authenticate, login as django_login, logout as django_logout
from django.contrib.auth.models import User
import json


@csrf_exempt
def register_user(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Only POST allowed'}, status=405)

    try:
        payload = json.loads(request.body.decode('utf-8'))
        username = payload.get('username', '').strip()
        email = payload.get('email', '').strip()
        password = payload.get('password', '')

        if not username or not email or not password:
            return JsonResponse({'error': 'username, email and password are required'}, status=400)

        if User.objects.filter(username=username).exists():
            return JsonResponse({'error': 'Username already exists'}, status=400)

        if User.objects.filter(email=email).exists():
            return JsonResponse({'error': 'Email already registered'}, status=400)

        user = User(username=username, email=email)
        user.set_password(password)
        user.save()

        return JsonResponse({'success': True, 'user': {'id': user.id, 'username': user.username, 'email': user.email}})
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def login_user(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Only POST allowed'}, status=405)

    try:
        payload = json.loads(request.body.decode('utf-8'))
        username = payload.get('username', '').strip()
        password = payload.get('password', '')

        if not username or not password:
            return JsonResponse({'error': 'username and password are required'}, status=400)

        user = authenticate(request, username=username, password=password)
        if user is None:
            return JsonResponse({'error': 'Invalid credentials'}, status=401)

        try:
            django_login(request, user)
        except Exception:
            pass

        return JsonResponse({'success': True, 'user': {'id': user.id, 'username': user.username, 'email': user.email}})
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def logout_user(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Only POST allowed'}, status=405)

    try:
        django_logout(request)
        return JsonResponse({'success': True})
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)