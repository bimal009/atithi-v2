CREATE TYPE "nationality" AS ENUM('Nepali', 'Indian', 'British', 'French', 'Other');--> statement-breakpoint
CREATE TYPE "organization_size" AS ENUM('Just one', '2 to 5', '6 or more');--> statement-breakpoint
CREATE TYPE "property_amenity" AS ENUM('Free parking', 'Airport pickup', 'Shuttle service', 'Taxi service', 'EV charging', '24 hour front desk', 'Luggage storage', 'Room service', 'Housekeeping', 'Laundry', 'Restaurant', 'Bar', 'Cafe', 'Breakfast', 'Rooftop', 'Garden', 'Swimming pool', 'Spa', 'Sauna', 'Gym', 'Yoga', 'Kids play area', 'Game room', 'Banquet hall', 'Conference room', 'Business centre', 'Tour desk', 'Trekking support', 'Bicycle rental', 'Currency exchange', 'Card and QR payment', 'Lift', 'Power backup', 'CCTV security', 'Fire safety', 'First aid', 'Pet friendly', 'Free Wi-Fi in common areas', 'Express check-in', 'Lounge', 'Library', 'Terrace', 'Bonfire', 'Barbecue', 'Live music', 'Gift shop', 'ATM on site', 'Doctor on call', 'Babysitting', 'Smoking area', 'Solar hot water', 'Vegetarian food', 'Cultural programme', 'Boating', 'Jungle safari', 'Camping', 'Two-wheeler parking', 'Bus parking', 'Helipad', 'Travel insurance help', 'Ticket booking', 'Car rental', 'Wedding services', 'Outdoor catering', 'Packed lunch', 'Bakery', 'Coworking space', 'Massage', 'Steam bath', 'Meditation hall', 'Organic farm', 'Fishing', 'Rafting', 'Paragliding', 'Drinking water station', 'Waste recycling');--> statement-breakpoint
CREATE TYPE "property_status" AS ENUM('Live', 'Setup');--> statement-breakpoint
CREATE TYPE "property_type" AS ENUM('Hotel', 'Resort', 'Guest house', 'Boutique hotel', 'Homestay', 'Lodge', 'Villa', 'Apartment');--> statement-breakpoint
CREATE TYPE "province" AS ENUM('Koshi', 'Madhesh', 'Bagmati', 'Gandaki', 'Lumbini', 'Karnali', 'Sudurpashchim');--> statement-breakpoint
CREATE TYPE "bed_type" AS ENUM('1 single bed', '2 single beds', '3 single beds', '4 single beds', '1 double bed', '2 double beds', '1 queen bed', '2 queen beds', '1 king bed', '2 king beds', '1 double, 1 single', '1 queen, 1 single', '1 king, 1 single', '1 king, 2 single', '1 bunk bed', '2 bunk beds', 'Dormitory bunk', '1 sofa bed', '1 king, 1 sofa bed', 'Floor mattresses');--> statement-breakpoint
CREATE TYPE "room_amenity" AS ENUM('Free Wi-Fi', 'Air conditioning', 'Heater', 'Fan', 'Smart TV', 'Telephone', 'Attached bathroom', 'Hot water', 'Bathtub', 'Toiletries', 'Towels', 'Hair dryer', 'Tea and coffee', 'Drinking water', 'Mini fridge', 'Minibar', 'Kitchenette', 'Work desk', 'Wardrobe', 'Iron', 'Safe', 'Sofa', 'Extra bed', 'Private balcony', 'Lake view', 'Mountain view', 'Garden view', 'City view', 'Soundproof', 'Non-smoking', 'Wheelchair access', 'Bidet', 'Slippers and robe', 'Mirror', 'Electric blanket', 'Mosquito net', 'USB charging points', 'Alarm clock', 'Blackout curtains', 'Reading lamp', 'Dining area', 'Living area', 'Microwave', 'Connecting rooms', 'Smart lock', 'Smoke detector', 'Baby cot', 'Private entrance', 'Interconnected balcony', 'Courtyard view', 'River view', 'Jacuzzi', 'Rain shower', 'Weighing scale', 'Shaving mirror', 'Laundry basket', 'Streaming services', 'Bluetooth speaker', 'Newspaper', 'Wake-up call', 'Daily housekeeping', 'Umbrella', 'Torch');--> statement-breakpoint
CREATE TYPE "cancel_fee" AS ENUM('first_night', 'full_stay');--> statement-breakpoint
CREATE TYPE "meal_plan" AS ENUM('EP', 'CP', 'MAP', 'AP');--> statement-breakpoint
CREATE TYPE "booking_source" AS ENUM('Phone', 'Walk-in', 'WhatsApp', 'Messenger', 'Instagram');--> statement-breakpoint
CREATE TYPE "payment_method" AS ENUM('Cash', 'eSewa', 'Khalti', 'Fonepay', 'Card');--> statement-breakpoint
CREATE TYPE "reservation_status" AS ENUM('Pending', 'Confirmed', 'Checked in', 'Checked out', 'Cancelled');--> statement-breakpoint
CREATE TYPE "cleaning_status" AS ENUM('Dirty', 'Cleaning', 'Clean', 'Inspected');--> statement-breakpoint
CREATE TYPE "room_status" AS ENUM('Available', 'Reserved', 'Occupied', 'Out of order');--> statement-breakpoint
CREATE TYPE "price_unit" AS ENUM('Per plate', 'Per person', 'Per hour', 'Per 6 hours', 'Per half day', 'Per day', 'Per event');--> statement-breakpoint
ALTER TABLE "organization" ALTER COLUMN "property_count" SET DATA TYPE "organization_size" USING "property_count"::"organization_size";--> statement-breakpoint
ALTER TABLE "property" ALTER COLUMN "type" SET DATA TYPE "property_type" USING "type"::"property_type";--> statement-breakpoint
ALTER TABLE "property" ALTER COLUMN "province" SET DATA TYPE "province" USING "province"::"province";--> statement-breakpoint
ALTER TABLE "property" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "property" ALTER COLUMN "status" SET DATA TYPE "property_status" USING "status"::"property_status";--> statement-breakpoint
ALTER TABLE "property" ALTER COLUMN "status" SET DEFAULT 'Setup'::"property_status";--> statement-breakpoint
ALTER TABLE "property" ALTER COLUMN "amenities" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "property" ALTER COLUMN "amenities" SET DATA TYPE "property_amenity"[] USING "amenities"::"property_amenity"[];--> statement-breakpoint
ALTER TABLE "property" ALTER COLUMN "amenities" SET DEFAULT '{}'::"property_amenity"[];--> statement-breakpoint
ALTER TABLE "room_type" ALTER COLUMN "bed" SET DATA TYPE "bed_type" USING "bed"::"bed_type";--> statement-breakpoint
ALTER TABLE "room_type" ALTER COLUMN "amenities" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "room_type" ALTER COLUMN "amenities" SET DATA TYPE "room_amenity"[] USING "amenities"::"room_amenity"[];--> statement-breakpoint
ALTER TABLE "room_type" ALTER COLUMN "amenities" SET DEFAULT '{}'::"room_amenity"[];--> statement-breakpoint
ALTER TABLE "room" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "room" ALTER COLUMN "status" SET DATA TYPE "room_status" USING "status"::"room_status";--> statement-breakpoint
ALTER TABLE "room" ALTER COLUMN "status" SET DEFAULT 'Available'::"room_status";--> statement-breakpoint
ALTER TABLE "room" ALTER COLUMN "cleaning_status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "room" ALTER COLUMN "cleaning_status" SET DATA TYPE "cleaning_status" USING "cleaning_status"::"cleaning_status";--> statement-breakpoint
ALTER TABLE "room" ALTER COLUMN "cleaning_status" SET DEFAULT 'Clean'::"cleaning_status";--> statement-breakpoint
ALTER TABLE "venue" ALTER COLUMN "price_unit" SET DATA TYPE "price_unit" USING "price_unit"::"price_unit";--> statement-breakpoint
ALTER TABLE "rate_plan" ALTER COLUMN "meal_plan" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "rate_plan" ALTER COLUMN "meal_plan" SET DATA TYPE "meal_plan" USING "meal_plan"::"meal_plan";--> statement-breakpoint
ALTER TABLE "rate_plan" ALTER COLUMN "meal_plan" SET DEFAULT 'EP'::"meal_plan";--> statement-breakpoint
ALTER TABLE "rate_plan" ALTER COLUMN "late_cancel_fee" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "rate_plan" ALTER COLUMN "late_cancel_fee" SET DATA TYPE "cancel_fee" USING "late_cancel_fee"::"cancel_fee";--> statement-breakpoint
ALTER TABLE "rate_plan" ALTER COLUMN "late_cancel_fee" SET DEFAULT 'first_night'::"cancel_fee";--> statement-breakpoint
ALTER TABLE "rate_plan" ALTER COLUMN "no_show_fee" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "rate_plan" ALTER COLUMN "no_show_fee" SET DATA TYPE "cancel_fee" USING "no_show_fee"::"cancel_fee";--> statement-breakpoint
ALTER TABLE "rate_plan" ALTER COLUMN "no_show_fee" SET DEFAULT 'first_night'::"cancel_fee";--> statement-breakpoint
ALTER TABLE "guest" ALTER COLUMN "nationality" SET DATA TYPE "nationality" USING "nationality"::"nationality";--> statement-breakpoint
ALTER TABLE "payment" ALTER COLUMN "method" SET DATA TYPE "payment_method" USING "method"::"payment_method";--> statement-breakpoint
ALTER TABLE "reservation" ALTER COLUMN "source" SET DATA TYPE "booking_source" USING "source"::"booking_source";--> statement-breakpoint
ALTER TABLE "reservation" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "reservation" ALTER COLUMN "status" SET DATA TYPE "reservation_status" USING "status"::"reservation_status";--> statement-breakpoint
ALTER TABLE "reservation" ALTER COLUMN "status" SET DEFAULT 'Confirmed'::"reservation_status";