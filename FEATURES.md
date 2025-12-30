# SweetBox Features

## Feature Enhancements

### FE002 - Element Add Behaviour (Page)

**Status**: ✅ Implemented

**Description**: Enhanced page creation with support for associating existing forms and buttons, image uploads, and automatic navigation.

#### Features

1. **Keep Current Fields**
   - All existing page fields are preserved: `element_id`, `display_name`, `description`
   - Backward compatible with existing pages

2. **Project-Scoped Elements**
   - All elements (forms, buttons) must be within the current project
   - API validates element existence before association
   - Prevents cross-project element references

3. **Add Existing Forms to Page**
   - Multi-select checkbox interface
   - Shows all available forms in the current project
   - Displays form name and element_id for clarity
   - Forms are loaded dynamically when creating a page

4. **Add Existing Buttons to Page**
   - Multi-select checkbox interface
   - Shows all available buttons in the current project
   - Displays button name and element_id for clarity
   - Buttons are loaded dynamically when creating a page

5. **Image Upload Support**
   - Upload images that are read and appended to description/purpose
   - Images are converted to base64 data URLs
   - Appended text format: `\n\n[Image: filename]\n<base64_data>`
   - Does not delete existing description text
   - Supports common image formats (jpg, png, gif, etc.)
   - Maximum file size: 5MB
   - Image preview shown before saving

6. **Default Back/Exit Button**
   - Checkbox option to include default back/exit button
   - Ensures clean and automatic navigation
   - Stored in page metadata for future use

#### Technical Implementation

**API Changes** (`app/api/pages/route.ts`):
- Accepts `associated_forms` array
- Accepts `associated_buttons` array
- Accepts `default_back_button` boolean
- Validates all associated elements exist in project
- Stores associations in `button_actions` JSONB field

**UI Changes** (`components/ElementEditor.tsx`):
- Enhanced modal for page creation
- Dynamic loading of forms and buttons
- Image upload with preview
- Multi-select checkboxes for forms/buttons
- Scrollable modal to accommodate new fields

**Data Structure**:
```json
{
  "button_actions": {
    "page_elements": {
      "forms": ["form_id_1", "form_id_2"],
      "buttons": ["button_id_1", "button_id_2"],
      "default_back_button": true
    }
  }
}
```

#### Usage

1. Navigate to Dashboard
2. Select a project
3. Click "+ Add Element"
4. Select "Page" as element type
5. Fill in required fields (Element ID, Display Name)
6. Optionally:
   - Upload an image (appends to description)
   - Select existing forms to add to page
   - Select existing buttons to add to page
   - Enable default back/exit button
7. Click "Save Element"

#### Bug Fixes

- Fixed buttons API route incorrectly inserting elements as type "form" instead of "button"
- Fixed buttons API response returning `{ form: data }` instead of `{ button: data }`

---

## Future Enhancements

- [ ] Edit existing pages to modify associations
- [ ] Visual page builder with drag-and-drop
- [ ] Image optimization before storage
- [ ] Page templates
- [ ] Form/button preview in page creation modal

