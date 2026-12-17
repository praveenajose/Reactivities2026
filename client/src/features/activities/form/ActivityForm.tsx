import { Box, Paper, Typography, Button } from "@mui/material";
import { useActivities } from "../../../lib/hooks/useActivities";
import { useNavigate, useParams } from "react-router";
import { useForm } from "react-hook-form";
import { useEffect } from "react";
import {
  activitySchema,
  type ActivitySchema,
} from "../../../lib/schemas/activitySchema";
import { zodResolver } from "@hookform/resolvers/zod";
import TextInput from "../../../app/shared/components/TextInput";
import SelectInput from "../../../app/shared/components/SelectInput";
import { categoryOptions } from "./categoryOptions";
import DateTimeInput from "../../../app/shared/components/DateTimeInput";
import type { z } from "zod";
import LocationInput from "../../../app/shared/components/LocationInput";

//const today = new Date().toISOString().split("T")[0];

export default function ActivityForm() {
  const { reset, handleSubmit, control } = useForm<
    z.input<typeof activitySchema>,
    any,
    ActivitySchema
  >({
    mode: "onTouched",
    resolver: zodResolver(activitySchema),
  });
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  // Use the useActivities hook to access the updateActivity mutation
  const { createActivity, updateActivity, activity, isActivityLoading } =
    useActivities(id);

  useEffect(() => {
    if (activity)
      reset({
        ...activity,
        location: {
          venue: activity.venue,
          city: activity.city,
          latitude: activity.latitude,
          longitude: activity.longitude,
        },
      });
  }, [activity, reset]);

  const onSubmit = async (data: ActivitySchema) => {
    console.log(activity);
    console.log(data);
    const { location, ...restOfActivityInputs } = data;
    const flattendData = { ...location, ...restOfActivityInputs };
    console.log(location);
    console.log(restOfActivityInputs);
    console.log(flattendData);
    try {
      if (activity) {
        // Call the updateActivity mutation
        await updateActivity.mutateAsync(
          { ...activity, ...flattendData },
          {
            onSuccess: () => navigate(`/activities/${activity.id}`), // Navigate to the activity details page after updating
          },
        );
      } else {
        // Call the createActivity mutation
        await createActivity.mutateAsync(
          {
            ...flattendData,
            id: "",
            isCancelled: false,
            city: flattendData.city ?? "",
          },
          {
            onSuccess: (id) => {
              navigate(`/activities/${id}`); // Navigate to the activity details page after creating
            },
          },
        );
      }
    } catch (error) {
      console.log(error);
    }
  };

  if (isActivityLoading) return <Typography>Loading...</Typography>;

  return (
    <Paper sx={{ borderRadius: 3, p: 3 }}>
      <Typography variant="h5" gutterBottom color="primary" sx={{ pb: 1 }}>
        {activity?.id ? "Edit Activity" : "Create Activity"}
      </Typography>
      <Box
        component="form"
        onSubmit={handleSubmit(onSubmit)}
        sx={{ display: "flex", flexDirection: "column", gap: 3 }}
      >
        <TextInput label="Title" name="title" control={control} />
        <TextInput
          label="Description"
          name="description"
          control={control}
          multiline
          rows={3}
        />
        <Box sx={{ display: "flex", justifyContent: "end", gap: 3 }}>
          <SelectInput
            items={categoryOptions}
            label="Category"
            name="category"
            control={control}
          />
          <DateTimeInput label="Date" name="date" control={control} />
        </Box>

        <LocationInput
          label="Enter the location"
          name="location"
          control={control}
        />
        <Box sx={{ display: "flex", justifyContent: "end", gap: 3 }}>
          <Button color="inherit" onClick={() => navigate("/activities")}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="success"
            disabled={createActivity.isPending || updateActivity.isPending}
          >
            Submit
          </Button>
        </Box>
      </Box>
    </Paper>
  );
}
