import unittest
from validate import validate_svg
class UnsafeSvgTests(unittest.TestCase):
    def svg(self,body='',extra=''):return f'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" {extra}>{body}</svg>'.encode()
    def test_safe_original_geometry(self):self.assertEqual(validate_svg(self.svg('<path d="M0 0L10 10" fill="none"/>')),(32,32))
    def test_script_rejected(self):
        with self.assertRaises(ValueError):validate_svg(self.svg('<script>alert(1)</script>'))
    def test_event_attribute_rejected(self):
        with self.assertRaises(ValueError):validate_svg(self.svg(extra='onload="alert(1)"'))
    def test_external_image_rejected(self):
        with self.assertRaises(ValueError):validate_svg(self.svg('<image href="https://example.com/a.png"/>'))
    def test_foreign_object_rejected(self):
        with self.assertRaises(ValueError):validate_svg(self.svg('<foreignObject/>'))
    def test_dtd_rejected(self):
        with self.assertRaises(ValueError):validate_svg(b'<!DOCTYPE svg [<!ENTITY x "bad">]>'+self.svg())
    def test_resource_reference_rejected(self):
        with self.assertRaises(ValueError):validate_svg(self.svg('<path fill="url(#unsafe)"/>'))
    def test_wrong_viewbox_rejected(self):
        with self.assertRaises(ValueError):validate_svg(self.svg().replace(b'0 0 32 32',b'0 0 33 32'))
if __name__=='__main__':unittest.main()
