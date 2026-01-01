import { Request, Response } from 'express';
import { AppDataSource } from '../config/database';
import { User } from '../entities/User';
import { calculateNextBirthday9amUTC } from '../utils/date';

export class UserController {
  private userRepository = AppDataSource.getRepository(User);

  async createUser(req: Request, res: Response): Promise<Response> {
    try {
      const { firstName, lastName, email, birthday, location } = req.body;

      if (!firstName || !lastName || !email || !birthday || !location) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      const newUser = this.userRepository.create({
        firstName,
        lastName,
        email,
        birthdayDate: birthday,
        timezoneId: location,
        nextMessageScheduledAt: calculateNextBirthday9amUTC(
          new Date(birthday),
          location
        ),
      });

      await this.userRepository.save(newUser);

      return res.status(201).json({ id: newUser.id, message: 'User created' });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  }

  async updateUser(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;
      const { firstName, lastName, email, birthday, location } = req.body;

      const user = await this.userRepository.findOneBy({ id });

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      user.firstName = firstName || user.firstName;
      user.lastName = lastName || user.lastName;
      user.email = email || user.email;
      user.birthdayDate = birthday || user.birthdayDate;
      user.timezoneId = location || user.timezoneId;

      if (birthday || location) {
        user.nextMessageScheduledAt = calculateNextBirthday9amUTC(
          new Date(user.birthdayDate),
          user.timezoneId
        );
      }

      await this.userRepository.save(user);

      return res.json({ id: user.id, message: 'User updated' });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  }

  async deleteUser(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;
      const result = await this.userRepository.delete(id);

      if (result.affected === 0) {
        return res.status(404).json({ message: 'User not found' });
      }

      return res.json({ message: 'User deleted' });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  }
}
