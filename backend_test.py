import requests
import sys
import json
from datetime import datetime

class PsychologyAssessmentTester:
    def __init__(self, base_url="https://mental-insight-1.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def run_test(self, name, method, endpoint, expected_status, data=None, expected_fields=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)

            print(f"Status Code: {response.status_code}")
            
            success = response.status_code == expected_status
            response_data = {}
            
            if response.status_code < 500:
                try:
                    response_data = response.json()
                    print(f"Response: {json.dumps(response_data, indent=2)[:500]}...")
                except:
                    print(f"Response Text: {response.text[:200]}...")
            
            # Check expected fields if provided
            if success and expected_fields and response_data:
                for field in expected_fields:
                    if field not in response_data:
                        success = False
                        print(f"❌ Missing expected field: {field}")
                        break
            
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                self.test_results.append({
                    "test": name,
                    "status": "PASSED",
                    "details": f"Status: {response.status_code}"
                })
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                self.test_results.append({
                    "test": name,
                    "status": "FAILED", 
                    "details": f"Expected {expected_status}, got {response.status_code}"
                })

            return success, response_data

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.test_results.append({
                "test": name,
                "status": "FAILED",
                "details": f"Error: {str(e)}"
            })
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test(
            "Root API Endpoint",
            "GET", 
            "",
            200,
            expected_fields=["message"]
        )

    def test_get_questions(self):
        """Test getting psychology questions"""
        success, response = self.run_test(
            "Get Questions",
            "GET",
            "questions", 
            200
        )
        
        if success and response:
            # Validate questions structure
            if isinstance(response, list) and len(response) == 12:
                print(f"✅ Found {len(response)} questions as expected")
                
                # Check first question structure
                first_q = response[0]
                required_fields = ['id', 'text', 'options', 'trait']
                if all(field in first_q for field in required_fields):
                    print("✅ Question structure is correct")
                    
                    # Check options structure (A, B, C, D)
                    options = first_q.get('options', {})
                    if all(opt in options for opt in ['A', 'B', 'C', 'D']):
                        print("✅ Question options (A-D) are present")
                    else:
                        print("❌ Missing A-D options in questions")
                        success = False
                else:
                    print("❌ Question structure is incorrect")
                    success = False
            else:
                print(f"❌ Expected 12 questions, got {len(response) if isinstance(response, list) else 'invalid format'}")
                success = False
        
        return success, response

    def test_submit_assessment(self):
        """Test submitting assessment with sample data"""
        # Sample assessment data
        sample_responses = []
        for i in range(1, 13):  # 12 questions
            sample_responses.append({
                "question_id": i,
                "selected_option": "A"  # All A answers for testing
            })
        
        assessment_data = {
            "name": f"Test User {datetime.now().strftime('%H%M%S')}",
            "responses": sample_responses
        }
        
        success, response = self.run_test(
            "Submit Assessment",
            "POST",
            "submit-assessment",
            200,
            data=assessment_data,
            expected_fields=["id", "name", "openness", "conscientiousness", "extraversion", "agreeableness", "neuroticism"]
        )
        
        if success and response:
            # Validate personality scores are percentages (0-100)
            traits = ["openness", "conscientiousness", "extraversion", "agreeableness", "neuroticism"]
            for trait in traits:
                score = response.get(trait, -1)
                if 0 <= score <= 100:
                    print(f"✅ {trait}: {score}% (valid range)")
                else:
                    print(f"❌ {trait}: {score}% (invalid range)")
                    success = False
        
        return success, response

    def test_get_results(self):
        """Test getting all assessment results"""
        return self.run_test(
            "Get All Results",
            "GET",
            "results",
            200
        )

def main():
    print("🧠 Starting Psychology Assessment API Tests")
    print("=" * 50)
    
    tester = PsychologyAssessmentTester()
    
    # Test sequence
    print("\n📋 Testing API Endpoints...")
    
    # Test root endpoint
    tester.test_root_endpoint()
    
    # Test questions endpoint
    questions_success, questions_data = tester.test_get_questions()
    
    # Test assessment submission
    assessment_success, assessment_data = tester.test_submit_assessment()
    
    # Test results endpoint
    tester.test_get_results()
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All backend tests passed!")
        return 0
    else:
        print("❌ Some backend tests failed!")
        print("\nFailed Tests:")
        for result in tester.test_results:
            if result["status"] == "FAILED":
                print(f"  - {result['test']}: {result['details']}")
        return 1

if __name__ == "__main__":
    sys.exit(main())